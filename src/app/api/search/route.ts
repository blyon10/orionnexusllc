import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/queries/products";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const limited = rateLimit(clientKey(request, "search"), 40, 60_000);
  if (!limited.success) {
    return NextResponse.json({ error: "Too many searches" }, { status: 429 });
  }
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const products = await searchProducts(q, 8);
  return NextResponse.json({
    results: products.map((product) => ({
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      image: product.images[0]?.url ?? null,
    })),
  });
}
