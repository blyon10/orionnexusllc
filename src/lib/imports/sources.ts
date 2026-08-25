import { z } from "zod";
import type { ProductImportRecord, ProductSource } from "./types";

const recordSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  shortDescription: z.string().min(1),
  categorySlug: z.string().min(1),
  collectionSlugs: z.array(z.string()).optional(),
  priceCents: z.number().int().positive(),
  compareAtCents: z.number().int().positive().nullable().optional(),
  materials: z.string().optional(),
  careInstructions: z.string().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  newArrival: z.boolean().optional(),
  limited: z.boolean().optional(),
  images: z
    .array(z.object({ url: z.string().min(1), alt: z.string().min(1) }))
    .min(1),
  variants: z
    .array(
      z.object({
        size: z.string().min(1),
        color: z.string().min(1),
        colorHex: z.string().min(4),
        sku: z.string().min(1),
        inventory: z.number().int().nonnegative(),
        priceCents: z.number().int().positive().optional(),
      }),
    )
    .min(1),
});

export const jsonSource: ProductSource = {
  id: "json",
  label: "JSON",
  async import(input = "[]") {
    const parsed = JSON.parse(input) as unknown;
    return z.array(recordSchema).parse(parsed) as ProductImportRecord[];
  },
};

export function parseCsv(input: string): ProductImportRecord[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const header = lines[0]?.split(",").map((part) => part.trim()) ?? [];
  const required = ["slug", "name", "description", "categorySlug", "priceCents"];
  for (const key of required) {
    if (!header.includes(key)) {
      throw new Error(`CSV is missing required column: ${key}`);
    }
  }
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((part) => part.trim());
    const row: Record<string, string> = {};
    header.forEach((key, index) => {
      row[key] = cols[index] ?? "";
    });
    return {
      slug: row.slug,
      name: row.name,
      description: row.description,
      shortDescription: row.shortDescription || row.description,
      categorySlug: row.categorySlug,
      priceCents: Number(row.priceCents),
      images: [
        {
          url: row.imageUrl || `/products/${row.slug}.svg`,
          alt: row.name,
        },
      ],
      variants: [
        {
          size: row.size || "M",
          color: row.color || "Bone",
          colorHex: row.colorHex || "#E8E2D6",
          sku: row.sku || `${row.slug}-m-bone`.toUpperCase(),
          inventory: Number(row.inventory || 0),
        },
      ],
    } satisfies ProductImportRecord;
  });
}

export const csvSource: ProductSource = {
  id: "csv",
  label: "CSV",
  async import(input = "") {
    return parseCsv(input);
  },
};
