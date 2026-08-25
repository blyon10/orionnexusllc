import { describe, expect, it } from "vitest";
import { parseCheckoutForm } from "@/lib/checkout-form";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

const validShipping = {
  email: " customer@example.com ",
  name: "Jane Doe",
  line1: "1314 Laurenwood Way",
  line2: "",
  city: "Littleton",
  region: "CO",
  postal: "80129",
  country: "US",
  couponCode: "",
};

describe("parseCheckoutForm", () => {
  it("returns field errors when required shipping fields are empty", () => {
    const result = parseCheckoutForm(
      form({
        email: "",
        name: "",
        line1: "",
        city: "",
        postal: "",
        country: "US",
      }),
    );

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toBe("Please check the highlighted fields and try again.");
    expect(result.fieldErrors.email).toBeTruthy();
    expect(result.fieldErrors.name).toBeTruthy();
    expect(result.fieldErrors.line1).toBeTruthy();
    expect(result.fieldErrors.city).toBeTruthy();
    expect(result.fieldErrors.postal).toBeTruthy();
  });

  it("treats a blank coupon code as unused", () => {
    const result = parseCheckoutForm(form(validShipping));

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.couponCode).toBeUndefined();
    expect(result.data.email).toBe("customer@example.com");
  });
});
