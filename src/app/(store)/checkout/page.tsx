import { redirect } from "next/navigation";
import { Breadcrumbs, Container } from "@/components/ui/container";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCartSnapshot } from "@/app/actions/cart";
import { calculatePricing } from "@/lib/commerce/pricing";
import { formatMoney } from "@/lib/commerce/money";
import { prisma } from "@/lib/db";
import { stripeEnabled } from "@/lib/stripe";
import { shippingConfig } from "@/config/commerce";

export default async function CheckoutPage() {
  const cart = await getCartSnapshot().catch(() => null);
  if (!cart || cart.items.length === 0) {
    redirect("/shop");
  }
  const coupon = cart.couponCode
    ? await prisma.coupon.findUnique({ where: { code: cart.couponCode } })
    : null;
  const pricing = calculatePricing({
    lines: cart.items.map((item) => ({
      unitCents: item.unitCents,
      quantity: item.quantity,
    })),
    coupon,
  });

  return (
    <Container className="py-10">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/shop", label: "Shop" },
          { label: "Checkout" },
        ]}
      />
      <h1 className="mt-6 font-display text-5xl">Checkout</h1>
      {!stripeEnabled() ? (
        <p className="mt-4 border border-sale px-4 py-3 text-sm">
          Stripe test keys are not configured. Checkout cannot collect payment until
          STRIPE_SECRET_KEY is set.
        </p>
      ) : null}
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
        <CheckoutForm couponCode={cart.couponCode} />
        <aside className="h-fit border border-line p-6">
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  {item.quantity} × {item.name} ({item.color}/{item.size})
                </span>
                <span>{formatMoney(item.unitCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatMoney(pricing.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Discount</dt>
              <dd>{formatMoney(pricing.discountCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>
                {pricing.shippingCents === 0
                  ? "Complimentary"
                  : formatMoney(pricing.shippingCents)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Tax</dt>
              <dd>{formatMoney(pricing.taxCents)}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>Total</dt>
              <dd>{formatMoney(pricing.totalCents)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-soft">
            Shipping estimate: {shippingConfig.estimatedDays}. Totals are recalculated on the
            server. Payment is completed on Stripe Checkout.
          </p>
        </aside>
      </div>
    </Container>
  );
}
