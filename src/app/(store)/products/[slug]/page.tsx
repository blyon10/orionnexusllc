import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container } from "@/components/ui/container";
import { ProductGrid } from "@/components/product/product-card";
import { ProductDetail } from "@/components/product/product-detail";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries/products";
import { getWishlistProductIds } from "@/app/actions/wishlist";
import { formatMoney } from "@/lib/commerce/money";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return { title: "Product" };
  const title = product.seoTitle ?? product.name;
  const description = product.seoDescription ?? product.shortDescription;
  const image = product.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `${siteConfig.url}/products/${product.slug}` },
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();
  const [related, wishlisted] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId),
    getWishlistProductIds(),
  ]);
  const published = product.reviews;
  const average =
    published.length === 0
      ? 0
      : published.reduce((sum, review) => sum + review.rating, 0) / published.length;

  return (
    <Container className="py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription,
          image: product.images.map((image) => `${siteConfig.url}${image.url}`),
          sku: product.variants[0]?.sku,
          brand: { "@type": "Brand", name: siteConfig.name },
          offers: {
            "@type": "Offer",
            priceCurrency: product.currency.toUpperCase(),
            price: formatMoney(product.priceCents).replace(/[^\d.]/g, ""),
            availability: product.variants.some((variant) => variant.inventory > 0)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${siteConfig.url}/products/${product.slug}`,
          },
          ...(published.length
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: average.toFixed(1),
                  reviewCount: published.length,
                },
              }
            : {}),
        }}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/shop", label: "Shop" },
          { href: `/${product.category.slug}`, label: product.category.name },
          { label: product.name },
        ]}
      />
      <ProductDetail product={product} wishlisted={wishlisted.includes(product.id)} />
      <section className="mt-20">
        <h2 className="font-display text-3xl">You may also like</h2>
        <div className="mt-8">
          <ProductGrid products={related} wishlisted={wishlisted} />
        </div>
      </section>
    </Container>
  );
}
