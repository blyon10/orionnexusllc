import type Stripe from "stripe";
import { LOW_STOCK_THRESHOLD } from "@/config/commerce";
import { availableInventory } from "@/lib/commerce/inventory";
import { prisma } from "@/lib/db";
import {
  sendAdminNewOrder,
  sendLowInventoryAlert,
  sendOrderConfirmation,
  sendRefundNotice,
} from "@/lib/email/templates";
import { getStripe } from "@/lib/stripe";

export async function constructStripeEvent(
  payload: string,
  signature: string,
): Promise<Stripe.Event> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  }
  return getStripe().webhooks.constructEvent(payload, signature, secret);
}

export async function processStripeEvent(event: Stripe.Event): Promise<void> {
  try {
    await prisma.processedWebhookEvent.create({
      data: { id: event.id, type: event.type },
    });
  } catch {
    return;
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfillCheckout(event.data.object as Stripe.Checkout.Session);
      break;
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired":
      await releaseCheckout(event.data.object as Stripe.Checkout.Session);
      break;
    case "payment_intent.payment_failed":
      await markPaymentFailed(event.data.object as Stripe.PaymentIntent);
      break;
    case "charge.refunded":
      await markRefunded(event.data.object as Stripe.Charge);
      break;
    default:
      break;
  }
}

async function fulfillCheckout(session: Stripe.Checkout.Session) {
  if (session.payment_status === "unpaid") {
    return;
  }
  const orderId = session.metadata?.orderId ?? session.client_reference_id;
  if (!orderId) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.paymentStatus === "PAID") return;

  await prisma.$transaction(async (tx) => {
    const reservations = await tx.inventoryReservation.findMany({
      where: { orderId: order.id, status: "ACTIVE" },
    });
    for (const reservation of reservations) {
      const updated = await tx.productVariant.updateMany({
        where: {
          id: reservation.variantId,
          inventory: { gte: reservation.quantity },
        },
        data: { inventory: { decrement: reservation.quantity } },
      });
      if (updated.count !== 1) {
        throw new Error(`Inventory decrement failed for ${reservation.variantId}`);
      }
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: { status: "CONSUMED" },
      });
    }
    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        fulfillmentStatus: "PROCESSING",
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id,
        stripeCheckoutSessionId: session.id,
      },
    });
    if (order.couponCode) {
      await tx.coupon.updateMany({
        where: { code: order.couponCode },
        data: { usedCount: { increment: 1 } },
      });
    }
    if (order.customerId) {
      await tx.cartItem.deleteMany({
        where: { cart: { userId: order.customerId } },
      });
    }
  });

  const payload = {
    email: order.email,
    orderNumber: order.orderNumber,
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      totalCents: item.totalCents,
    })),
    totalCents: order.totalCents,
    currency: order.currency,
  };
  await sendOrderConfirmation(payload);
  await sendAdminNewOrder(payload);

  for (const item of order.items) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      include: {
        product: true,
        reservations: {
          where: { status: "ACTIVE", expiresAt: { gt: new Date() } },
        },
      },
    });
    if (!variant) continue;
    const reserved = variant.reservations.reduce((sum, row) => sum + row.quantity, 0);
    const available = availableInventory(variant.inventory, reserved);
    if (available <= LOW_STOCK_THRESHOLD) {
      await sendLowInventoryAlert({
        sku: variant.sku,
        name: variant.product.name,
        available,
      });
    }
  }
}

async function releaseCheckout(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId ?? session.client_reference_id;
  if (!orderId) return;
  await prisma.$transaction([
    prisma.inventoryReservation.updateMany({
      where: { orderId, status: "ACTIVE" },
      data: { status: "RELEASED" },
    }),
    prisma.order.updateMany({
      where: { id: orderId, paymentStatus: "PENDING" },
      data: { paymentStatus: "FAILED", fulfillmentStatus: "CANCELLED" },
    }),
  ]);
}

async function markPaymentFailed(intent: Stripe.PaymentIntent) {
  if (!intent.id) return;
  await prisma.order.updateMany({
    where: { stripePaymentIntentId: intent.id, paymentStatus: "PENDING" },
    data: { paymentStatus: "FAILED" },
  });
}

async function markRefunded(charge: Stripe.Charge) {
  const paymentIntent =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : charge.payment_intent?.id;
  if (!paymentIntent) return;
  const order = await prisma.order.findFirst({
    where: { stripePaymentIntentId: paymentIntent },
  });
  if (!order) return;
  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: charge.refunded ? "REFUNDED" : "PARTIALLY_REFUNDED",
      fulfillmentStatus: charge.refunded ? "CANCELLED" : order.fulfillmentStatus,
    },
  });
  await sendRefundNotice({ email: order.email, orderNumber: order.orderNumber });
}
