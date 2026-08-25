"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";
import { toggleWishlist } from "@/app/actions/wishlist";
import { Badge } from "@/components/ui/badge";
import { PriceDisplay } from "@/components/ui/price";
import { unique } from "@/lib/utils";
import type { ProductCardRecord } from "@/lib/queries/products";

export function ProductCard({
  product,
  wishlisted = false,
}: {
  product: ProductCardRecord;
  wishlisted?: boolean;
}) {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(wishlisted);
  const primary = product.images[0];
  const hover = product.images[1] ?? product.images[0];
  const colors = unique(product.variants.map((variant) => variant.colorHex));
  const inStock = product.variants.some((variant) => variant.inventory > 0);
  const defaultVariant = product.variants.find((variant) => variant.inventory > 0);

  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
        {primary ? (
          <>
            <Image
              src={primary.url}
              alt={primary.alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-opacity duration-500 group-hover:opacity-0"
            />
            {hover ? (
              <Image
                src={hover.url}
                alt={hover.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            ) : null}
          </>
        ) : null}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {product.newArrival ? <Badge>New</Badge> : null}
          {product.bestseller ? <Badge tone="olive">Best seller</Badge> : null}
          {product.limited ? <Badge>Limited</Badge> : null}
          {product.compareAtCents && product.compareAtCents > product.priceCents ? (
            <Badge tone="sale">Sale</Badge>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-paper/80 text-ink"
          onClick={() =>
            start(async () => {
              const result = await toggleWishlist(product.id);
              if (result.ok) setSaved(result.saved);
            })
          }
        >
          <Heart filled={saved} />
        </button>
        <button
          type="button"
          disabled={!inStock || pending || !defaultVariant}
          onClick={() =>
            defaultVariant &&
            start(async () => {
              await addToCart(defaultVariant.id, 1);
            })
          }
          className="absolute inset-x-3 bottom-3 translate-y-3 bg-ink px-4 py-3 text-[10px] uppercase tracking-[0.18em] text-paper opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 disabled:opacity-40"
        >
          {inStock ? (pending ? "Adding…" : "Quick add") : "Out of stock"}
        </button>
      </div>
      <div className="mt-3 space-y-1">
        <Link href={`/products/${product.slug}`} className="block text-sm hover:text-olive">
          {product.name}
        </Link>
        <PriceDisplay
          priceCents={product.priceCents}
          compareAtCents={product.compareAtCents}
        />
        <div className="flex gap-1.5 pt-1" aria-label="Available colors">
          {colors.slice(0, 6).map((hex) => (
            <span
              key={hex}
              className="h-3 w-3 border border-line"
              style={{ background: hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  wishlisted = [],
}: {
  products: ProductCardRecord[];
  wishlisted?: string[];
}) {
  if (products.length === 0) {
    return (
      <p className="border border-line px-6 py-16 text-center text-sm text-ink-soft">
        No products match these filters.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          wishlisted={wishlisted.includes(product.id)}
        />
      ))}
    </div>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        d="M12 19s-7-4.4-7-9.2C5 7 6.8 5.5 9 5.5c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.5 4 4.3C19 14.6 12 19 12 19z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
