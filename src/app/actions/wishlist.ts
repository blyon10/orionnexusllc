"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function toggleWishlist(productId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, error: "signin" };
  }
  const wishlist = await prisma.wishlist.upsert({
    where: { userId: session.user.id },
    update: {},
    create: { userId: session.user.id },
  });
  const existing = await prisma.wishlistItem.findUnique({
    where: {
      wishlistId_productId: { wishlistId: wishlist.id, productId },
    },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
    });
  }
  revalidatePath("/", "layout");
  return { ok: true as const, saved: !existing };
}

export async function getWishlistProductIds() {
  const session = await auth();
  if (!session?.user?.id) return [];
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: session.user.id },
    include: { items: true },
  });
  return wishlist?.items.map((item) => item.productId) ?? [];
}
