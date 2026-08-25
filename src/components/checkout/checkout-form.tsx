"use client";

import { useActionState } from "react";
import { startCheckout } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { shippingConfig } from "@/config/commerce";

export function CheckoutForm({ couponCode }: { couponCode: string | null }) {
  const [state, action, pending] = useActionState(startCheckout, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="couponCode" value={couponCode ?? ""} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" required autoComplete="name" />
      </div>
      <div>
        <Label htmlFor="line1">Address</Label>
        <Input id="line1" name="line1" required autoComplete="address-line1" />
      </div>
      <div>
        <Label htmlFor="line2">Apartment, suite (optional)</Label>
        <Input id="line2" name="line2" autoComplete="address-line2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" required autoComplete="address-level2" />
        </div>
        <div>
          <Label htmlFor="region">State / region</Label>
          <Input id="region" name="region" autoComplete="address-level1" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="postal">Postal code</Label>
          <Input id="postal" name="postal" required autoComplete="postal-code" />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <select
            id="country"
            name="country"
            className="w-full border border-line bg-paper px-3 py-3 text-sm"
            defaultValue={shippingConfig.countries[0] ?? "US"}
          >
            {shippingConfig.countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>
      </div>
      {state?.error ? <p className="text-sm text-sale">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Redirecting to Stripe…" : "Continue to payment"}
      </Button>
    </form>
  );
}
