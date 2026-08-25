import { Prisma } from "@prisma/client";
import type { SortValue } from "@/config/commerce";
import { prisma } from "@/lib/db";

export type ProductFilters = {
  category?: string;
  collection?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  availability?: "in_stock" | "out_of_stock";
  sort?: SortValue;
  page?: number;
  pageSize?: number;
};

const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  category: true,
  variants: true,
  collections: { include: { collection: true } },
  _count: { select: { reviews: { where: { published: true } } } },
} satisfies Prisma.ProductInclude;

export type ProductCardRecord = Prisma.ProductGetPayload<{
  include: typeof productCardInclude;
}>;

export async function listProducts(filters: ProductFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));
  const where = buildWhere(filters);

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productCardInclude,
      orderBy: buildOrder(filters.sort),
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, page, pageSize, pageCount: Math.ceil(total / pageSize) };
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: {
      ...productCardInclude,
      reviews: {
        where: { published: true },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 12,
      },
    },
  });
}

export async function getFeaturedProducts(take = 8) {
  return prisma.product.findMany({
    where: { status: "ACTIVE", featured: true },
    include: productCardInclude,
    orderBy: { updatedAt: "desc" },
    take,
  });
}

export async function getBestsellers(take = 8) {
  return prisma.product.findMany({
    where: { status: "ACTIVE", bestseller: true },
    include: productCardInclude,
    take,
  });
}

export async function getRelatedProducts(productId: string, categoryId: string) {
  return prisma.product.findMany({
    where: { status: "ACTIVE", categoryId, id: { not: productId } },
    include: productCardInclude,
    take: 4,
  });
}

export async function searchProducts(query: string, take = 8) {
  const q = query.trim();
  if (q.length < 2) return [];
  return prisma.product.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { hasSome: [q.toLowerCase()] } },
        { variants: { some: { sku: { contains: q, mode: "insensitive" } } } },
        { category: { name: { contains: q, mode: "insensitive" } } },
        { collections: { some: { collection: { name: { contains: q, mode: "insensitive" } } } } },
      ],
    },
    include: productCardInclude,
    take,
  });
}

function buildWhere(filters: ProductFilters): Prisma.ProductWhereInput {
  const AND: Prisma.ProductWhereInput[] = [{ status: "ACTIVE" }];
  if (filters.category) {
    AND.push({ category: { slug: filters.category } });
  }
  if (filters.collection) {
    AND.push({
      collections: { some: { collection: { slug: filters.collection } } },
    });
  }
  if (filters.search?.trim()) {
    const q = filters.search.trim();
    AND.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { tags: { hasSome: [q.toLowerCase()] } },
        { variants: { some: { sku: { contains: q, mode: "insensitive" } } } },
      ],
    });
  }
  if (filters.minPrice !== undefined) {
    AND.push({ priceCents: { gte: filters.minPrice } });
  }
  if (filters.maxPrice !== undefined) {
    AND.push({ priceCents: { lte: filters.maxPrice } });
  }
  if (filters.sizes?.length) {
    AND.push({ variants: { some: { size: { in: filters.sizes } } } });
  }
  if (filters.colors?.length) {
    AND.push({ variants: { some: { color: { in: filters.colors } } } });
  }
  if (filters.availability === "in_stock") {
    AND.push({ variants: { some: { inventory: { gt: 0 } } } });
  }
  if (filters.availability === "out_of_stock") {
    AND.push({ variants: { every: { inventory: { lte: 0 } } } });
  }
  return { AND };
}

function buildOrder(
  sort?: SortValue,
): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "newest":
      return { createdAt: "desc" };
    case "price-asc":
      return { priceCents: "asc" };
    case "price-desc":
      return { priceCents: "desc" };
    case "bestselling":
      return { bestseller: "desc" };
    default:
      return { featured: "desc" };
  }
}

export async function getFilterFacets(category?: string, collection?: string) {
  const products = await prisma.product.findMany({
    where: buildWhere({ category, collection }),
    select: {
      priceCents: true,
      variants: { select: { size: true, color: true, colorHex: true } },
    },
  });
  const sizes = new Set<string>();
  const colors = new Map<string, string>();
  let min = Number.POSITIVE_INFINITY;
  let max = 0;
  for (const product of products) {
    min = Math.min(min, product.priceCents);
    max = Math.max(max, product.priceCents);
    for (const variant of product.variants) {
      sizes.add(variant.size);
      colors.set(variant.color, variant.colorHex);
    }
  }
  return {
    sizes: [...sizes].sort(),
    colors: [...colors.entries()].map(([name, hex]) => ({ name, hex })),
    minPrice: Number.isFinite(min) ? min : 0,
    maxPrice: max,
  };
}
