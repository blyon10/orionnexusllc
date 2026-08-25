export type ProductImportRecord = {
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  categorySlug: string;
  collectionSlugs?: string[];
  priceCents: number;
  compareAtCents?: number | null;
  materials?: string;
  careInstructions?: string;
  tags?: string[];
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  limited?: boolean;
  images: Array<{ url: string; alt: string }>;
  variants: Array<{
    size: string;
    color: string;
    colorHex: string;
    sku: string;
    inventory: number;
    priceCents?: number;
  }>;
};

export type ProductSource = {
  id: string;
  label: string;
  import: (input?: string) => Promise<ProductImportRecord[]>;
};

export class UnauthorizedSourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedSourceError";
  }
}
