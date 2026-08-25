export const ZERO_DECIMAL_CURRENCIES = new Set([
  "bif",
  "clp",
  "djf",
  "gnf",
  "jpy",
  "kmf",
  "krw",
  "mga",
  "pyg",
  "rwf",
  "ugx",
  "vnd",
  "vuv",
  "xaf",
  "xof",
  "xpf",
]);

export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) {
    throw new Error("Invalid money amount");
  }
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function addCents(...values: number[]): number {
  return values.reduce((sum, value) => {
    if (!Number.isInteger(value)) {
      throw new Error("Money values must be integer cents");
    }
    return sum + value;
  }, 0);
}

export function clampCents(value: number): number {
  if (!Number.isInteger(value)) {
    throw new Error("Money values must be integer cents");
  }
  return Math.max(0, value);
}

export function formatMoney(
  cents: number,
  currency = "usd",
  locale = "en-US",
): string {
  const code = currency.toUpperCase();
  const zeroDecimal = ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase());
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: zeroDecimal ? 0 : 2,
  }).format(zeroDecimal ? cents : cents / 100);
}

export function isOnSale(priceCents: number, compareAtCents?: number | null): boolean {
  return Boolean(compareAtCents && compareAtCents > priceCents);
}

export function discountPercent(
  priceCents: number,
  compareAtCents?: number | null,
): number | null {
  if (!isOnSale(priceCents, compareAtCents) || !compareAtCents) {
    return null;
  }
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}
