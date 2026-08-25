"use server";

import { revalidatePath } from "next/cache";
import { MAX_CART_QUANTITY } from "@/config/commerce";
import { getOrCreateCart } from "@/lib/cart";
import { availableInventory, assertCanFulfill } from "@/lib/commerce/inventory";
import { prisma } from "@/lib/db";

export async function addToCart(variantId: string, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false as const, error: "Invalid quantity." };
  }
  const cart = await getOrCreateCart();
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: {
      product: true,
      reservations: {
        where: { status: "ACTIVE", expiresAt: { gt: new Date() } },
      },
    },
  });
  if (!variant || variant.product.status !== "ACTIVE") {
    return { ok: false as const, error: "This product is unavailable." };
  }
  const existing = cart.items.find((item) => item.variantId === variantId);
  const nextQty = Math.min(MAX_CART_QUANTITY, (existing?.quantity ?? 0) + quantity);
  const reserved = variant.reservations.reduce((sum, row) => sum + row.quantity, 0);
  try {
    assertCanFulfill(availableInventory(variant.inventory, reserved), nextQty);
  } catch {
    return { ok: false as const, error: "Not enough stock for that quantity." };
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, variantId, quantity: nextQty },
    });
  }
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function updateCartItem(itemId: string, quantity: number) {
  const cart = await getOrCreateCart();
  const item = cart.items.find((row) => row.id === itemId);
  if (!item) return { ok: false as const, error: "Item not found." };
  if (quantity < 1) {
    await prisma.cartItem.delete({ where: { id: itemId } });
    revalidatePath("/", "layout");
    return { ok: true as const };
  }
  const reserved = await prisma.inventoryReservation.aggregate({
    where: {
      variantId: item.variantId,
      status: "ACTIVE",
      expiresAt: { gt: new Date() },
    },
    _sum: { quantity: true },
  });
  const available = availableInventory(
    item.variant.inventory,
    reserved._sum.quantity ?? 0,
  );
  if (quantity > available) {
    return { ok: false as const, error: "Not enough stock for that quantity." };
  }
  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: Math.min(MAX_CART_QUANTITY, quantity) },
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function removeCartItem(itemId: string) {
  const cart = await getOrCreateCart();
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function applyCartCoupon(code: string) {
  const cart = await getOrCreateCart();
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });
  if (!coupon?.active) {
    return { ok: false as const, error: "Invalid coupon." };
  }
  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: coupon.code },
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function getCartSnapshot() {
  const cart = await getOrCreateCart();
  return {
    id: cart.id,
    couponCode: cart.couponCode,
    count: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    items: cart.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      variantId: item.variantId,
      size: item.variant.size,
      color: item.variant.color,
      sku: item.variant.sku,
      inventory: item.variant.inventory,
      name: item.variant.product.name,
      slug: item.variant.product.slug,
      unitCents: item.variant.priceCents ?? item.variant.product.priceCents,
      image:
        item.variant.imageUrl ?? item.variant.product.images[0]?.url ?? null,
    })),
  };
}
