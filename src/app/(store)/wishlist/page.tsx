import Link from "next/link";
import { auth } from "@/auth";
import { ProductGrid } from "@/components/product/product-card";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <Container className="py-16">
        <h1 className="font-display text-5xl">Wishlist</h1>
        <p className="mt-4 text-sm text-ink-soft">
          Sign in to save pieces across devices. Guest saves stay in this browser until you create
          an account.
        </p>
        <Link href="/account/login" className="mt-6 inline-block text-[11px] uppercase tracking-[0.16em]">
          Sign in
        </Link>
      </Container>
    );
  }
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" } },
              category: true,
              variants: true,
              collections: { include: { collection: true } },
              _count: { select: { reviews: { where: { published: true } } } },
            },
          },
        },
      },
    },
  });
  const products = wishlist?.items.map((item) => item.product) ?? [];
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Wishlist</h1>
      <div className="mt-10">
        <ProductGrid products={products} wishlisted={products.map((product) => product.id)} />
      </div>
    </Container>
  );
}
