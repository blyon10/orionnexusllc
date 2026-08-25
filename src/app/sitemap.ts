import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/shop",
    "/t-shirts",
    "/sweatshirts",
    "/collections",
    "/about",
    "/contact",
    "/size-guide",
    "/legal/privacy",
    "/legal/terms",
    "/legal/refund",
    "/legal/returns",
    "/legal/shipping",
    "/legal/cookies",
  ].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
  }));

  if (!process.env.DATABASE_URL) return staticRoutes;

  try {
    const [products, collections] = await Promise.all([
      prisma.product.findMany({
        where: { status: "ACTIVE" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({ select: { slug: true, updatedAt: true } }),
    ]);
    return [
      ...staticRoutes,
      ...products.map((product) => ({
        url: `${siteConfig.url}/products/${product.slug}`,
        lastModified: product.updatedAt,
      })),
      ...collections.map((collection) => ({
        url: `${siteConfig.url}/collections/${collection.slug}`,
        lastModified: collection.updatedAt,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
