import { CHECKOUT_RESERVATION_MINUTES, MAX_CART_QUANTITY } from "@/config/commerce";
import { auth } from "@/auth";
import { getOrCreateCart } from "@/lib/cart";
import { availableInventory, assertCanFulfill } from "@/lib/commerce/inventory";
import { createOrderNumber } from "@/lib/commerce/order-number";
import { calculatePricing } from "@/lib/commerce/pricing";
import { prisma } from "@/lib/db";
import { getStripe, stripeEnabled, stripeIntegrationIdentifier } from "@/lib/stripe";
import { siteConfig } from "@/config/site";
import { z } from "zod";
import type { Coupon } from "@prisma/client";

export const checkoutSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80),
  line1: z.string().min(3).max(120),
  line2: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  region: z.string().max(80).optional(),
  postal: z.string().min(3).max(20),
  country: z.string().length(2),
  couponCode: z.string().max(40).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export async function createCheckout(input: CheckoutInput) {
  if (!stripeEnabled()) {
    throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY to enable checkout.");
  }

  const session = await auth();
  const cart = await getOrCreateCart();
  if (cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const variantIds = cart.items.map((item) => item.variantId);
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const variants = await tx.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: { include: { category: true, images: true } },
        reservations: { where: { status: "ACTIVE", expiresAt: { gt: now } } },
      },
    });
    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

    const lines = cart.items.map((item) => {
      const variant = variantMap.get(item.variantId);
      if (!variant || variant.product.status !== "ACTIVE") {
        throw new Error("A product in your cart is no longer available.");
      }
      if (item.quantity > MAX_CART_QUANTITY) {
        throw new Error("Quantity exceeds the allowed limit.");
      }
      const reserved = variant.reservations.reduce((sum, row) => sum + row.quantity, 0);
      const available = availableInventory(variant.inventory, reserved);
      assertCanFulfill(available, item.quantity);
      const unitCents = variant.priceCents ?? variant.product.priceCents;
      return {
        item,
        variant,
        unitCents,
        quantity: item.quantity,
        productId: variant.productId,
        categorySlug: variant.product.category.slug,
      };
    });

    let coupon: Coupon | null = null;
    if (input.couponCode) {
      coupon = await tx.coupon.findUnique({
        where: { code: input.couponCode.trim().toUpperCase() },
      });
      if (!coupon) {
        throw new Error("Invalid coupon.");
      }
    }

    const pricing = calculatePricing({
      lines: lines.map((line) => ({
        unitCents: line.unitCents,
        quantity: line.quantity,
        productId: line.productId,
        categorySlug: line.categorySlug,
      })),
      coupon,
      now,
    });
    if (pricing.couponError) {
      throw new Error(pricing.couponError);
    }

    const order = await tx.order.create({
      data: {
        orderNumber: createOrderNumber(now),
        customerId: session?.user?.id,
        email: input.email.toLowerCase(),
        subtotalCents: pricing.subtotalCents,
        discountCents: pricing.discountCents,
        shippingCents: pricing.shippingCents,
        taxCents: pricing.taxCents,
        totalCents: pricing.totalCents,
        couponCode: coupon?.code,
        shippingName: input.name,
        shippingLine1: input.line1,
        shippingLine2: input.line2,
        shippingCity: input.city,
        shippingRegion: input.region,
        shippingPostal: input.postal,
        shippingCountry: input.country.toUpperCase(),
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            variantId: line.variant.id,
            name: line.variant.product.name,
            sku: line.variant.sku,
            size: line.variant.size,
            color: line.variant.color,
            quantity: line.quantity,
            unitCents: line.unitCents,
            totalCents: line.unitCents * line.quantity,
            imageUrl:
              line.variant.imageUrl ??
              line.variant.product.images[0]?.url ??
              null,
          })),
        },
      },
    });

    const expiresAt = new Date(now.getTime() + CHECKOUT_RESERVATION_MINUTES * 60_000);
    for (const line of lines) {
      await tx.inventoryReservation.create({
        data: {
          variantId: line.variant.id,
          orderId: order.id,
          quantity: line.quantity,
          expiresAt,
        },
      });
    }

    return { order, lines, pricing, coupon };
  });

  const stripe = getStripe();
  const origin = siteConfig.url.replace(/\/$/, "");
  const stripeLineItems = [
    ...result.lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: "usd",
        unit_amount: line.unitCents,
        product_data: {
          name: `${line.variant.product.name} — ${line.variant.color} / ${line.variant.size}`,
        },
      },
    })),
    ...(result.pricing.shippingCents > 0
      ? [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: result.pricing.shippingCents,
              product_data: { name: "Standard shipping" },
            },
          },
        ]
      : []),
    ...(result.pricing.taxCents > 0
      ? [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: result.pricing.taxCents,
              product_data: { name: "Tax" },
            },
          },
        ]
      : []),
  ];

  const discounts =
    result.pricing.discountCents > 0
      ? await createStripeCoupon(result.pricing.discountCents)
      : undefined;

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email.toLowerCase(),
    client_reference_id: result.order.id,
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/canceled?order=${result.order.orderNumber}`,
    metadata: {
      orderId: result.order.id,
      orderNumber: result.order.orderNumber,
    },
    line_items: stripeLineItems,
    discounts,
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_RESERVATION_MINUTES * 60,
    integration_identifier: stripeIntegrationIdentifier(),
  });

  await prisma.order.update({
    where: { id: result.order.id },
    data: { stripeCheckoutSessionId: checkoutSession.id },
  });

  if (!checkoutSession.url) {
    throw new Error("Stripe did not return a checkout URL.");
  }
  return { url: checkoutSession.url, orderId: result.order.id };
}

async function createStripeCoupon(amountOff: number) {
  const stripe = getStripe();
  const coupon = await stripe.coupons.create({
    amount_off: amountOff,
    currency: "usd",
    duration: "once",
    name: "Order discount",
  });
  return [{ coupon: coupon.id }];
}
