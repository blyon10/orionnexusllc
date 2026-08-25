import { customAlphabet } from "nanoid";
import Stripe from "stripe";
import { STRIPE_INTEGRATION_PREFIX } from "@/config/commerce";

const suffix = customAlphabet("abcdefghijklmnopqrstuvwxyz", 8);

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  if (key.startsWith("sk_live_") && process.env.ALLOW_LIVE_STRIPE !== "true") {
    throw new Error("Live Stripe keys are blocked unless ALLOW_LIVE_STRIPE=true");
  }
  if (!stripe) {
    stripe = new Stripe(key);
  }
  return stripe;
}

export function stripeIntegrationIdentifier(): string {
  return `${STRIPE_INTEGRATION_PREFIX}${suffix()}`;
}

export function stripeEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
