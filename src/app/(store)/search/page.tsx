import { ProductGrid } from "@/components/product/product-card";
import { Container } from "@/components/ui/container";
import { searchProducts } from "@/lib/queries/products";
import { getWishlistProductIds } from "@/app/actions/wishlist";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const products = q.trim().length >= 2 ? await searchProducts(q, 24).catch(() => []) : [];
  const wishlisted = await getWishlistProductIds().catch(() => []);
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Search</h1>
      <p className="mt-3 text-sm text-ink-soft">
        {q ? `Results for “${q}”` : "Use the search icon in the header to find a piece."}
      </p>
      <div className="mt-10">
        <ProductGrid products={products} wishlisted={wishlisted} />
      </div>
    </Container>
  );
}
