"use client";

import { useActionState } from "react";
import { startCheckout } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { shippingConfig } from "@/config/commerce";
import type { CheckoutFormErrors, CheckoutFormField } from "@/lib/checkout-form";
import { cn } from "@/lib/utils";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-sale">{message}</p>;
}

export function CheckoutForm({ couponCode }: { couponCode: string | null }) {
  const [state, action, pending] = useActionState(startCheckout, undefined);
  const fieldErrors: CheckoutFormErrors = state?.fieldErrors ?? {};

  function fieldProps(name: CheckoutFormField) {
    const invalid = Boolean(fieldErrors[name]);
    return {
      name,
      "aria-invalid": invalid,
      className: cn(invalid && "border-sale"),
    };
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="couponCode" value={couponCode ?? ""} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...fieldProps("email")}
        />
        <FieldError message={fieldErrors.email} />
      </div>
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" autoComplete="name" {...fieldProps("name")} />
        <FieldError message={fieldErrors.name} />
      </div>
      <div>
        <Label htmlFor="line1">Address</Label>
        <Input id="line1" autoComplete="address-line1" {...fieldProps("line1")} />
        <FieldError message={fieldErrors.line1} />
      </div>
      <div>
        <Label htmlFor="line2">Apartment, suite (optional)</Label>
        <Input id="line2" autoComplete="address-line2" {...fieldProps("line2")} />
        <FieldError message={fieldErrors.line2} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" autoComplete="address-level2" {...fieldProps("city")} />
          <FieldError message={fieldErrors.city} />
        </div>
        <div>
          <Label htmlFor="region">State / region</Label>
          <Input
            id="region"
            autoComplete="address-level1"
            {...fieldProps("region")}
          />
          <FieldError message={fieldErrors.region} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="postal">Postal code</Label>
          <Input
            id="postal"
            autoComplete="postal-code"
            {...fieldProps("postal")}
          />
          <FieldError message={fieldErrors.postal} />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <select
            id="country"
            name="country"
            defaultValue={shippingConfig.countries[0] ?? "US"}
            aria-invalid={Boolean(fieldErrors.country)}
            className={cn(
              "w-full border border-line bg-paper px-3 py-3 text-sm",
              fieldErrors.country && "border-sale",
            )}
          >
            {shippingConfig.countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.country} />
        </div>
      </div>
      {state?.error ? <p className="text-sm text-sale">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Redirecting to Stripe…" : "Continue to payment"}
      </Button>
    </form>
  );
}
