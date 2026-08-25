import { shippingConfig, taxConfig } from "@/config/commerce";
import { applyCoupon, type CouponInput, type CouponItem } from "./coupon";
import { addCents, clampCents } from "./money";

export type PricingLine = {
  unitCents: number;
  quantity: number;
  productId?: string;
  categorySlug?: string;
};

export type PricingInput = {
  lines: PricingLine[];
  coupon?: CouponInput | null;
  shippingCents?: number;
  freeShippingThresholdCents?: number;
  taxRateBps?: number;
  taxApplyToShipping?: boolean;
  now?: Date;
};

export type PricingBreakdown = {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  couponError?: string;
};

export function lineTotal(unitCents: number, quantity: number): number {
  if (!Number.isInteger(unitCents) || unitCents < 0) {
    throw new Error("Invalid unit price");
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Invalid quantity");
  }
  return unitCents * quantity;
}

export function calculatePricing(input: PricingInput): PricingBreakdown {
  const subtotalCents = input.lines.reduce(
    (sum, line) => addCents(sum, lineTotal(line.unitCents, line.quantity)),
    0,
  );

  let discountCents = 0;
  let couponError: string | undefined;
  if (input.coupon) {
    const items: CouponItem[] = input.lines.map((line) => ({
      productId: line.productId ?? "",
      categorySlug: line.categorySlug,
      lineTotalCents: lineTotal(line.unitCents, line.quantity),
    }));
    const result = applyCoupon(input.coupon, subtotalCents, input.now, items);
    if (result.ok) {
      discountCents = result.discountCents;
    } else {
      couponError = result.error;
    }
  }

  const merchandiseCents = clampCents(subtotalCents - discountCents);
  const threshold =
    input.freeShippingThresholdCents ?? shippingConfig.freeThresholdCents;
  const baseShipping = input.shippingCents ?? shippingConfig.standardCents;
  const shippingCents =
    merchandiseCents === 0 || merchandiseCents >= threshold ? 0 : baseShipping;

  const rateBps = input.taxRateBps ?? taxConfig.rateBps;
  const applyToShipping = input.taxApplyToShipping ?? taxConfig.applyToShipping;
  const taxable = applyToShipping
    ? addCents(merchandiseCents, shippingCents)
    : merchandiseCents;
  const taxCents = Math.round((taxable * rateBps) / 10_000);
  const totalCents = addCents(merchandiseCents, shippingCents, taxCents);

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents,
    couponError,
  };
}
