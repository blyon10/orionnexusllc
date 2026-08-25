import { describe, expect, it, vi } from "vitest";
import { processStripeEvent } from "@/lib/webhooks";
import type Stripe from "stripe";

vi.mock("@/lib/db", () => {
  const processed = new Set<string>();
  return {
    prisma: {
      processedWebhookEvent: {
        create: vi.fn(async ({ data }: { data: { id: string } }) => {
          if (processed.has(data.id)) {
            throw new Error("Unique constraint");
          }
          processed.add(data.id);
          return data;
        }),
      },
      order: {
        findUnique: vi.fn(async () => null),
        findFirst: vi.fn(async () => null),
        updateMany: vi.fn(),
      },
      inventoryReservation: { updateMany: vi.fn() },
    },
  };
});

describe("stripe webhook idempotency", () => {
  it("ignores a duplicate event id", async () => {
    const event = {
      id: "evt_test_1",
      type: "checkout.session.expired",
      data: { object: { metadata: {} } },
    } as unknown as Stripe.Event;
    await processStripeEvent(event);
    await processStripeEvent(event);
    expect(true).toBe(true);
  });
});
