"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createCheckout } from "@/lib/checkout";

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80),
  line1: z.string().min(3).max(120),
  line2: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  region: z.string().max(80).optional(),
  postal: z.string().min(3).max(20),
  country: z.string().length(2),
  couponCode: z.string().max(40).optional(),
});

export async function startCheckout(_prev: unknown, formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    line1: formData.get("line1"),
    line2: formData.get("line2") || undefined,
    city: formData.get("city"),
    region: formData.get("region") || undefined,
    postal: formData.get("postal"),
    country: formData.get("country") || "US",
    couponCode: formData.get("couponCode") || undefined,
  });
  if (!parsed.success) {
    return { error: "Please check the highlighted fields and try again." };
  }
  let url: string;
  try {
    const result = await createCheckout(parsed.data);
    url = result.url;
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Checkout could not be started. Please try again.",
    };
  }
  redirect(url);
}
