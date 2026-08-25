export type DiscountType = "PERCENTAGE" | "FIXED";

export type CouponInput = {
  code: string;
  type: DiscountType;
  value: number;
  minOrderCents: number;
  maxUses: number | null;
  usedCount: number;
  startsAt: Date | null;
  endsAt: Date | null;
  active: boolean;
  productIds?: string[];
  categorySlugs?: string[];
};

export type CouponItem = {
  productId: string;
  categorySlug?: string;
  lineTotalCents: number;
};

export type CouponResult =
  | { ok: true; discountCents: number }
  | { ok: false; error: string };

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

export function applyCoupon(
  coupon: CouponInput,
  subtotalCents: number,
  now = new Date(),
  items: CouponItem[] = [],
): CouponResult {
  if (!coupon.active) {
    return { ok: false, error: "This coupon is no longer active." };
  }
  if (coupon.startsAt && now < coupon.startsAt) {
    return { ok: false, error: "This coupon is not yet valid." };
  }
  if (coupon.endsAt && now > coupon.endsAt) {
    return { ok: false, error: "This coupon has expired." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: "This coupon has reached its usage limit." };
  }
  if (subtotalCents < coupon.minOrderCents) {
    return {
      ok: false,
      error: "This order does not meet the coupon minimum.",
    };
  }

  const eligibleSubtotal = eligibleAmount(coupon, subtotalCents, items);

  if (eligibleSubtotal <= 0) {
    return { ok: false, error: "This coupon does not apply to the items in your cart." };
  }

  let discount = 0;
  if (coupon.type === "PERCENTAGE") {
    if (coupon.value < 0 || coupon.value > 100) {
      return { ok: false, error: "Invalid coupon." };
    }
    discount = Math.round((eligibleSubtotal * coupon.value) / 100);
  } else {
    if (coupon.value < 0) {
      return { ok: false, error: "Invalid coupon." };
    }
    discount = Math.min(coupon.value, eligibleSubtotal);
  }

  return { ok: true, discountCents: Math.min(discount, subtotalCents) };
}

function eligibleAmount(
  coupon: CouponInput,
  subtotalCents: number,
  items: CouponItem[],
): number {
  const productIds = coupon.productIds ?? [];
  const categorySlugs = coupon.categorySlugs ?? [];
  if (productIds.length === 0 && categorySlugs.length === 0) {
    return subtotalCents;
  }
  if (items.length === 0) {
    return 0;
  }
  return items.reduce((sum, item) => {
    const matchesProduct = productIds.includes(item.productId);
    const matchesCategory = item.categorySlug
      ? categorySlugs.includes(item.categorySlug)
      : false;
    return matchesProduct || matchesCategory ? sum + item.lineTotalCents : sum;
  }, 0);
}
