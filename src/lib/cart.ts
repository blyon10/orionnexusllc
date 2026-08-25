import { cookies } from "next/headers";
import { CART_COOKIE } from "@/config/commerce";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" as const } },
              category: true,
            },
          },
        },
      },
    },
    orderBy: { id: "asc" as const },
  },
};

export async function getCartIdFromCookie(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value;
}

export async function getOrCreateCart() {
  const session = await auth();
  const cookieStore = await cookies();
  const sessionCartId = cookieStore.get(CART_COOKIE)?.value;

  if (session?.user?.id) {
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: cartInclude,
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
        include: cartInclude,
      });
    }
    if (sessionCartId && sessionCartId !== cart.id) {
      await mergeGuestCart(sessionCartId, cart.id);
      cookieStore.delete(CART_COOKIE);
      cart = await prisma.cart.findUniqueOrThrow({
        where: { id: cart.id },
        include: cartInclude,
      });
    }
    return cart;
  }

  if (sessionCartId) {
    const existing = await prisma.cart.findUnique({
      where: { id: sessionCartId },
      include: cartInclude,
    });
    if (existing && !existing.userId) return existing;
  }

  const cart = await prisma.cart.create({
    data: {},
    include: cartInclude,
  });
  cookieStore.set(CART_COOKIE, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return cart;
}

async function mergeGuestCart(guestCartId: string, userCartId: string) {
  const guest = await prisma.cart.findUnique({
    where: { id: guestCartId },
    include: { items: true },
  });
  if (!guest || guest.userId) return;

  await prisma.$transaction(async (tx) => {
    for (const item of guest.items) {
      await tx.cartItem.upsert({
        where: {
          cartId_variantId: { cartId: userCartId, variantId: item.variantId },
        },
        update: { quantity: { increment: item.quantity } },
        create: {
          cartId: userCartId,
          variantId: item.variantId,
          quantity: item.quantity,
        },
      });
    }
    await tx.cart.delete({ where: { id: guest.id } });
  });
}
