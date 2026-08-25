"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, undefined);
  return (
    <form action={action} className="mt-8 max-w-sm space-y-3">
      <p className="font-display text-2xl">Join the community.</p>
      <p className="text-xs leading-5 text-ink-soft">
        Occasional notes on fabric, fit, and new drops. No resale of your email.
      </p>
      <Input name="email" type="email" required placeholder="Email address" aria-label="Email address" />
      <label className="flex items-start gap-2 text-xs text-ink-soft">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        I agree to receive emails from this store and understand I can unsubscribe at any time.
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Joining…" : "Subscribe"}
      </Button>
      {state && "error" in state ? (
        <p className="text-xs text-sale">{state.error}</p>
      ) : null}
      {state && "ok" in state ? (
        <p className="text-xs text-olive">You are on the list.</p>
      ) : null}
    </form>
  );
}
