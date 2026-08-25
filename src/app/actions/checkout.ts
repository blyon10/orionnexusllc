"use server";

import { redirect } from "next/navigation";
import { createCheckout } from "@/lib/checkout";
import {
  parseCheckoutForm,
  type CheckoutFormErrors,
} from "@/lib/checkout-form";

export type CheckoutActionState = {
  error?: string;
  fieldErrors?: CheckoutFormErrors;
};

export async function startCheckout(
  _prev: CheckoutActionState | undefined,
  formData: FormData,
): Promise<CheckoutActionState> {
  const parsed = parseCheckoutForm(formData);
  if (!parsed.success) {
    return { error: parsed.error, fieldErrors: parsed.fieldErrors };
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
