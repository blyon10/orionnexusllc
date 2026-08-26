"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/app/actions/cart";
import { toggleWishlist } from "@/app/actions/wishlist";
import { Button } from "@/components/ui/button";
import { PriceDisplay } from "@/components/ui/price";
import { Badge } from "@/components/ui/badge";
import { sizeGuide } from "@/config/commerce";
import { siteConfig } from "@/config/site";
import { unique } from "@/lib/utils";
import { stockLabel, stockStatus } from "@/lib/commerce/inventory";
import { LOW_STOCK_THRESHOLD } from "@/config/commerce";
import type { Prisma } from "@prisma/client";

type Product = Prisma.ProductGetPayload<{
  include: {
    images: true;
    category: true;
    variants: true;
    reviews: { include: { user: { select: { name: true } } } };
  };
}>;

export function ProductDetail({
  product,
  wishlisted,
}: {
  product: Product;
  wishlisted: boolean;
}) {
  const router = useRouter();
  const colors = unique(product.variants.map((variant) => variant.color));
  const [color, setColor] = useState(colors[0] ?? "");
  const sizes = product.variants
    .filter((variant) => variant.color === color)
    .map((variant) => variant.size);
  const [size, setSize] = useState(sizes[0] ?? "");
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const [saved, setSaved] = useState(wishlisted);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [activeImage, setActiveImage] = useState(0);

  const variant = useMemo(
    () =>
      product.variants.find((item) => item.color === color && item.size === size),
    [product.variants, color, size],
  );
  const images = product.images.length
    ? product.images
    : variant?.imageUrl
      ? [{ id: "v", url: variant.imageUrl, alt: product.name, sortOrder: 0, isPrimary: true, productId: product.id }]
      : [];
  const available = variant?.inventory ?? 0;
  const status = stockStatus(available, LOW_STOCK_THRESHOLD);

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-2">
      <div>
        <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
          {images[activeImage] ? (
            <Image
              src={images[activeImage].url}
              alt={images[activeImage].alt}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          ) : null}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`View image ${index + 1}`}
              onClick={() => setActiveImage(index)}
              className={`relative h-20 w-16 shrink-0 overflow-hidden border ${index === activeImage ? "border-ink" : "border-transparent"}`}
            >
              <Image src={image.url} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          {product.newArrival ? <Badge>New</Badge> : null}
          {product.bestseller ? <Badge tone="olive">Best seller</Badge> : null}
          {product.limited ? <Badge>Limited</Badge> : null}
        </div>
        <h1 className="mt-4 font-display text-5xl">{product.name}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {product.reviews.length
            ? `${(product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length).toFixed(1)} / 5 · ${product.reviews.length} reviews`
            : "No reviews yet"}
        </p>
        <PriceDisplay
          className="mt-4 text-lg"
          priceCents={variant?.priceCents ?? product.priceCents}
          compareAtCents={product.compareAtCents}
        />
        <p className="mt-6 max-w-xl text-sm leading-7 text-ink-soft">
          {product.shortDescription}
        </p>

        <fieldset className="mt-8">
          <legend className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            Color — {color}
          </legend>
          <div className="mt-3 flex gap-2">
            {colors.map((value) => {
              const hex = product.variants.find((item) => item.color === value)?.colorHex;
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={value}
                  onClick={() => {
                    setColor(value);
                    const nextSize =
                      product.variants.find((item) => item.color === value && item.size === size)
                        ?.size ??
                      product.variants.find((item) => item.color === value)?.size ??
                      "";
                    setSize(nextSize);
                  }}
                  className={`h-8 w-8 border ${value === color ? "border-ink" : "border-line"}`}
                  style={{ background: hex }}
                />
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="flex w-full items-center justify-between text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            <span>Size — {size}</span>
            <button type="button" className="underline" onClick={() => setGuide(true)}>
              Size guide
            </button>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((value) => {
              const option = product.variants.find(
                (item) => item.color === color && item.size === value,
              );
              const disabled = !option || option.inventory <= 0;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSize(value)}
                  className={`min-w-12 border px-3 py-2 text-sm ${value === size ? "border-ink bg-ink text-paper" : "border-line"} disabled:opacity-30`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex items-center gap-4">
          <label htmlFor="qty" className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            Qty
          </label>
          <input
            id="qty"
            type="number"
            min={1}
            max={10}
            value={qty}
            onChange={(event) => setQty(Number(event.target.value))}
            className="w-20 border border-line bg-paper px-3 py-2"
          />
          <p className="text-sm text-ink-soft">{stockLabel(status)}</p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            className="flex-1"
            disabled={!variant || status === "out_of_stock" || pending}
            onClick={() =>
              start(async () => {
                if (!variant) return;
                const result = await addToCart(variant.id, qty);
                setMessage(result.ok ? "Added to cart." : result.error);
              })
            }
          >
            Add to cart
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={!variant || status === "out_of_stock"}
            onClick={() =>
              start(async () => {
                if (!variant) return;
                const result = await addToCart(variant.id, qty);
                if (result.ok) router.push("/checkout");
                else setMessage(result.error);
              })
            }
          >
            Buy now
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              start(async () => {
                const result = await toggleWishlist(product.id);
                if (result.ok) setSaved(result.saved);
              })
            }
          >
            {saved ? "Saved" : "Wishlist"}
          </Button>
        </div>
        {message ? <p className="mt-3 text-sm">{message}</p> : null}

        <div className="sticky bottom-0 mt-8 flex gap-3 border-t border-line bg-paper py-3 lg:hidden">
          <Button
            className="flex-1"
            disabled={!variant || status === "out_of_stock" || pending}
            onClick={() =>
              start(async () => {
                if (!variant) return;
                await addToCart(variant.id, qty);
              })
            }
          >
            Add to cart
          </Button>
        </div>

        <dl className="mt-12 space-y-6 border-t border-line pt-8 text-sm leading-7">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Description</dt>
            <dd className="mt-2">{product.description}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Materials</dt>
            <dd className="mt-2">{product.materials}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Fit</dt>
            <dd className="mt-2">{product.fitNotes}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Care</dt>
            <dd className="mt-2">{product.careInstructions}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Shipping & returns</dt>
            <dd className="mt-2">
              {product.shippingInformation} Eligible items may be returned within
              {" "}{siteConfig.returnWindow}. Refunds are typically processed within
              {" "}{siteConfig.refundTime}.
            </dd>
          </div>
        </dl>

        <section className="mt-12 border-t border-line pt-8">
          <h2 className="font-display text-3xl">Reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">No published reviews yet.</p>
          ) : (
            <ul className="mt-6 space-y-6">
              {product.reviews.map((review) => (
                <li key={review.id}>
                  <p className="text-sm">
                    {review.rating}/5 · {review.user.name ?? "Customer"}
                    {review.verified ? " · Verified purchase" : ""}
                  </p>
                  <p className="mt-1 font-medium">{review.title}</p>
                  <p className="mt-1 text-sm text-ink-soft">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {guide ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-auto bg-paper p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl">{sizeGuide.title}</h2>
              <button type="button" onClick={() => setGuide(false)}>
                Close
              </button>
            </div>
            <p className="mt-3 text-sm text-ink-soft">{sizeGuide.note}</p>
            <table className="mt-6 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="py-2">Size</th>
                  <th>Chest</th>
                  <th>Length</th>
                  <th>Sleeve</th>
                </tr>
              </thead>
              <tbody>
                {sizeGuide.rows.map((row) => (
                  <tr key={row.size} className="border-b border-line">
                    <td className="py-2">{row.size}</td>
                    <td>{row.chest}</td>
                    <td>{row.length}</td>
                    <td>{row.sleeve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
