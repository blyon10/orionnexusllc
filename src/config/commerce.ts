export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof SIZES)[number];

export const LOW_STOCK_THRESHOLD = 5;
export const CHECKOUT_RESERVATION_MINUTES = 30;
/** Stripe rejects sessions that expire in 30 minutes or less after request latency. */
export const STRIPE_CHECKOUT_EXPIRES_BUFFER_SECONDS = 90;

export function stripeCheckoutExpiresAtUnix(nowMs = Date.now()) {
  return (
    Math.floor(nowMs / 1000) +
    CHECKOUT_RESERVATION_MINUTES * 60 +
    STRIPE_CHECKOUT_EXPIRES_BUFFER_SECONDS
  );
}
export const MAX_CART_QUANTITY = 10;
export const CART_COOKIE = "pasta_stack_cart";
export const WISHLIST_STORAGE_KEY = "pasta_stack_wishlist";
export const STRIPE_INTEGRATION_PREFIX = "pasta_stack_web_";

/**
 * Shipping and tax are configuration placeholders.
 * Replace with carrier rates and a reviewed tax setup before launch.
 * Stripe Tax is intentionally disabled until a registration exists.
 */
export const shippingConfig = {
  currency: "usd",
  standardCents: Number(process.env.SHIPPING_FLAT_CENTS ?? 800),
  freeThresholdCents: Number(process.env.FREE_SHIPPING_THRESHOLD_CENTS ?? 15000),
  estimatedDays: process.env.SHIPPING_ESTIMATE ?? "3–7 business days",
  countries: (process.env.SHIPPING_COUNTRIES ?? "US")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
};

export const taxConfig = {
  /** Basis points. Default 0 until the company provides a tax configuration. */
  rateBps: Number(process.env.TAX_RATE_BPS ?? 0),
  applyToShipping: process.env.TAX_APPLY_TO_SHIPPING === "true",
};

export const sizeGuide = {
  title: "Size guide",
  note: "Measurements are approximate garment measurements, not body measurements. If you are between sizes, we recommend sizing up for a relaxed fit.",
  rows: [
    { size: "XS", chest: "34–36 in", length: "26 in", sleeve: "8 in" },
    { size: "S", chest: "36–38 in", length: "27 in", sleeve: "8.5 in" },
    { size: "M", chest: "38–40 in", length: "28 in", sleeve: "9 in" },
    { size: "L", chest: "40–42 in", length: "29 in", sleeve: "9.5 in" },
    { size: "XL", chest: "42–44 in", length: "30 in", sleeve: "10 in" },
    { size: "XXL", chest: "44–46 in", length: "31 in", sleeve: "10.5 in" },
  ],
};

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "bestselling", label: "Best selling" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];
