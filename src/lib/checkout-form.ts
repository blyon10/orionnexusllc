import { z } from "zod";

export const checkoutSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  name: z.string().trim().min(2, "Enter your full name").max(80),
  line1: z.string().trim().min(3, "Enter a street address").max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "Enter a city").max(80),
  region: z.string().trim().max(80).optional(),
  postal: z.string().trim().min(3, "Enter a postal code").max(20),
  country: z.string().trim().length(2, "Choose a country"),
  couponCode: z.string().trim().max(40).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutFormField = keyof CheckoutInput;
export type CheckoutFormErrors = Partial<Record<CheckoutFormField, string>>;

export type CheckoutFormParseResult =
  | { success: true; data: CheckoutInput }
  | { success: false; error: string; fieldErrors: CheckoutFormErrors };

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

function optionalText(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export function parseCheckoutForm(formData: FormData): CheckoutFormParseResult {
  const parsed = checkoutSchema.safeParse({
    email: text(formData.get("email")),
    name: text(formData.get("name")),
    line1: text(formData.get("line1")),
    line2: optionalText(formData.get("line2")),
    city: text(formData.get("city")),
    region: optionalText(formData.get("region")),
    postal: text(formData.get("postal")),
    country: optionalText(formData.get("country")) ?? "US",
    couponCode: optionalText(formData.get("couponCode")),
  });

  if (!parsed.success) {
    const fieldErrors: CheckoutFormErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key as CheckoutFormField]) {
        fieldErrors[key as CheckoutFormField] = issue.message;
      }
    }
    return {
      success: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors,
    };
  }

  return { success: true, data: parsed.data };
}
