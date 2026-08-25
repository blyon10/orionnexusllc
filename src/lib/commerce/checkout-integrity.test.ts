import { describe, expect, it } from "vitest";
import { calculatePricing } from "@/lib/commerce/pricing";

describe("checkout price integrity", () => {
  it("ignores a client-claimed total and recalculates from unit prices", () => {
    const clientClaimedTotal = 1;
    const server = calculatePricing({
      lines: [{ unitCents: 6800, quantity: 2 }],
      shippingCents: 800,
      freeShippingThresholdCents: 20000,
      taxRateBps: 0,
    });
    expect(server.totalCents).not.toBe(clientClaimedTotal);
    expect(server.totalCents).toBe(14400);
  });
});
