import { describe, expect, it } from "vitest";
import { applyCoupon } from "@/lib/commerce/coupon";
import {
  availableInventory,
  canFulfill,
  stockStatus,
} from "@/lib/commerce/inventory";
import {
  addCents,
  discountPercent,
  formatMoney,
  isOnSale,
} from "@/lib/commerce/money";
import { createOrderNumber, isOrderNumber } from "@/lib/commerce/order-number";
import { calculatePricing, lineTotal } from "@/lib/commerce/pricing";
import { parseCsv } from "@/lib/imports/sources";
import { etsyAuthorizedSource } from "@/lib/imports";
import { UnauthorizedSourceError } from "@/lib/imports/types";
import { rateLimit } from "@/lib/rate-limit";
import { stripeCheckoutExpiresAtUnix } from "@/config/commerce";

describe("money", () => {
  it("formats usd from integer cents", () => {
    expect(formatMoney(6800, "usd")).toBe("$68.00");
  });

  it("adds integer cents only", () => {
    expect(addCents(100, 250, 3)).toBe(353);
    expect(() => addCents(1.5 as unknown as number)).toThrow();
  });

  it("detects sale pricing from compare-at", () => {
    expect(isOnSale(4800, 6200)).toBe(true);
    expect(discountPercent(4800, 6200)).toBe(23);
    expect(isOnSale(4800, 4800)).toBe(false);
  });
});

describe("coupon", () => {
  const base = {
    code: "WELCOME10",
    type: "PERCENTAGE" as const,
    value: 10,
    minOrderCents: 5000,
    maxUses: 100,
    usedCount: 1,
    startsAt: null,
    endsAt: null,
    active: true,
  };

  it("applies a percentage discount on the server", () => {
    const result = applyCoupon(base, 10000);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.discountCents).toBe(1000);
  });

  it("applies a fixed discount without exceeding the subtotal", () => {
    const result = applyCoupon({ ...base, type: "FIXED", value: 2500 }, 2000);
    expect(result.ok).toBe(false);
  });

  it("caps fixed discounts at the eligible subtotal", () => {
    const result = applyCoupon(
      { ...base, type: "FIXED", value: 2500, minOrderCents: 0 },
      2000,
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.discountCents).toBe(2000);
  });

  it("rejects expired and inactive coupons", () => {
    expect(
      applyCoupon({ ...base, active: false }, 10000).ok,
    ).toBe(false);
    expect(
      applyCoupon({ ...base, endsAt: new Date("2020-01-01") }, 10000).ok,
    ).toBe(false);
  });

  it("restricts coupons to matching products", () => {
    const result = applyCoupon(
      { ...base, minOrderCents: 0, productIds: ["p1"] },
      9000,
      new Date(),
      [
        { productId: "p2", lineTotalCents: 5000 },
        { productId: "p1", lineTotalCents: 4000 },
      ],
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.discountCents).toBe(400);
  });
});

describe("pricing", () => {
  it("never uses client-supplied totals", () => {
    const result = calculatePricing({
      lines: [
        { unitCents: 6800, quantity: 2 },
        { unitCents: 12800, quantity: 1 },
      ],
      shippingCents: 800,
      freeShippingThresholdCents: 15000,
      taxRateBps: 0,
    });
    expect(result.subtotalCents).toBe(26400);
    expect(result.shippingCents).toBe(0);
    expect(result.totalCents).toBe(26400);
  });

  it("charges shipping below the free threshold", () => {
    const result = calculatePricing({
      lines: [{ unitCents: 6800, quantity: 1 }],
      shippingCents: 800,
      freeShippingThresholdCents: 15000,
    });
    expect(result.shippingCents).toBe(800);
    expect(result.totalCents).toBe(7600);
  });

  it("applies tax after discount when configured", () => {
    const result = calculatePricing({
      lines: [{ unitCents: 10000, quantity: 1 }],
      coupon: {
        code: "TEN",
        type: "PERCENTAGE",
        value: 10,
        minOrderCents: 0,
        maxUses: null,
        usedCount: 0,
        startsAt: null,
        endsAt: null,
        active: true,
      },
      shippingCents: 0,
      freeShippingThresholdCents: 0,
      taxRateBps: 1000,
    });
    expect(result.discountCents).toBe(1000);
    expect(result.taxCents).toBe(900);
    expect(result.totalCents).toBe(9900);
  });

  it("rejects invalid line quantities", () => {
    expect(() => lineTotal(1000, 0)).toThrow();
  });
});

describe("inventory", () => {
  it("subtracts reservations from on-hand stock", () => {
    expect(availableInventory(12, 3)).toBe(9);
    expect(availableInventory(2, 5)).toBe(0);
  });

  it("prevents overselling", () => {
    expect(canFulfill(2, 3)).toBe(false);
    expect(canFulfill(2, 2)).toBe(true);
    expect(stockStatus(0, 5)).toBe("out_of_stock");
    expect(stockStatus(3, 5)).toBe("low_stock");
  });
});

describe("order numbers", () => {
  it("creates opaque order numbers", () => {
    const value = createOrderNumber(new Date("2026-08-25T00:00:00Z"));
    expect(isOrderNumber(value)).toBe(true);
    expect(value.startsWith("ON2608-")).toBe(true);
  });
});

describe("rate limit", () => {
  it("blocks bursts over the window", () => {
    const first = rateLimit("test:burst", 2, 60_000, 1);
    const second = rateLimit("test:burst", 2, 60_000, 2);
    const third = rateLimit("test:burst", 2, 60_000, 3);
    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(third.success).toBe(false);
  });
});

describe("product import", () => {
  it("parses authorized CSV rows", () => {
    const records = parseCsv(
      "slug,name,description,categorySlug,priceCents,sku,inventory\nbox-tee,Box Tee,Heavy cotton,t-shirts,6800,ONX-1,10",
    );
    expect(records).toHaveLength(1);
    expect(records[0]?.slug).toBe("box-tee");
    expect(records[0]?.priceCents).toBe(6800);
  });

  it("refuses unauthorized Etsy access", async () => {
    await expect(etsyAuthorizedSource.import()).rejects.toBeInstanceOf(
      UnauthorizedSourceError,
    );
  });
});

describe("stripe checkout expiry", () => {
  it("is more than 30 minutes in the future so Stripe accepts the session", () => {
    const nowMs = 1_700_000_000_000;
    const expiresAt = stripeCheckoutExpiresAtUnix(nowMs);
    expect(expiresAt - Math.floor(nowMs / 1000)).toBeGreaterThan(30 * 60);
  });
});
