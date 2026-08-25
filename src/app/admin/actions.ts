"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { slugify } from "@/lib/utils";
import type { FulfillmentStatus, ProductStatus } from "@prisma/client";

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const priceCents = Number(formData.get("priceCents"));
  const status = String(formData.get("status") ?? "DRAFT") as ProductStatus;
  const data = {
    name,
    slug: slugify(String(formData.get("slug") || name)),
    description: String(formData.get("description") ?? ""),
    shortDescription: String(formData.get("shortDescription") ?? ""),
    categoryId,
    priceCents,
    compareAtCents: formData.get("compareAtCents")
      ? Number(formData.get("compareAtCents"))
      : null,
    materials: String(formData.get("materials") ?? "") || null,
    careInstructions: String(formData.get("careInstructions") ?? "") || null,
    seoTitle: String(formData.get("seoTitle") ?? "") || null,
    seoDescription: String(formData.get("seoDescription") ?? "") || null,
    featured: formData.get("featured") === "on",
    bestseller: formData.get("bestseller") === "on",
    newArrival: formData.get("newArrival") === "on",
    limited: formData.get("limited") === "on",
    status,
  };
  if (id) {
    await prisma.product.update({ where: { id }, data });
    revalidatePath("/admin/products");
    redirect(`/admin/products/${id}`);
  }
  const created = await prisma.product.create({ data });
  revalidatePath("/admin/products");
  redirect(`/admin/products/${created.id}`);
}

export async function archiveProduct(productId: string) {
  await requireAdmin();
  await prisma.product.update({
    where: { id: productId },
    data: { status: "ARCHIVED" },
  });
  revalidatePath("/admin/products");
}

export async function updateVariantInventory(variantId: string, inventory: number) {
  await requireAdmin();
  await prisma.productVariant.update({
    where: { id: variantId },
    data: { inventory: Math.max(0, inventory) },
  });
  revalidatePath("/admin/products");
}

export async function updateFulfillment(orderId: string, status: FulfillmentStatus) {
  await requireAdmin();
  await prisma.order.update({
    where: { id: orderId },
    data: { fulfillmentStatus: status },
  });
  revalidatePath("/admin/orders");
}

export async function refundOrder(orderId: string) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.stripePaymentIntentId) {
    throw new Error("This order has no Stripe payment to refund.");
  }
  await getStripe().refunds.create({
    payment_intent: order.stripePaymentIntentId,
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
  });
  revalidatePath("/admin/orders");
}
