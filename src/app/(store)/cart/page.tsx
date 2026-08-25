import Link from "next/link";
import { getCartSnapshot, removeCartItem } from "@/app/actions/cart";
import { Container } from "@/components/ui/container";
import { formatMoney } from "@/lib/commerce/money";
import { calculatePricing } from "@/lib/commerce/pricing";

export default async function CartPage() {
  const cart = await getCartSnapshot().catch(() => null);
  if (!cart || cart.items.length === 0) {
    return (
      <Container className="py-16">
        <h1 className="font-display text-5xl">Cart</h1>
        <p className="mt-4 text-sm text-ink-soft">Your cart is empty.</p>
        <Link href="/shop" className="mt-6 inline-block text-[11px] uppercase tracking-[0.16em]">
          Continue shopping
        </Link>
      </Container>
    );
  }
  const pricing = calculatePricing({
    lines: cart.items.map((item) => ({
      unitCents: item.unitCents,
      quantity: item.quantity,
    })),
  });
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Cart</h1>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {cart.items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-4 text-sm">
            <div>
              <Link href={`/products/${item.slug}`}>{item.name}</Link>
              <p className="text-ink-soft">
                {item.color} / {item.size} × {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span>{formatMoney(item.unitCents * item.quantity)}</span>
              <form
                action={async () => {
                  "use server";
                  await removeCartItem(item.id);
                }}
              >
                <button type="submit">Remove</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm">Subtotal {formatMoney(pricing.subtotalCents)}</p>
      <Link href="/checkout" className="mt-6 inline-block bg-ink px-6 py-3 text-[11px] uppercase tracking-[0.16em] text-paper">
        Proceed to checkout
      </Link>
    </Container>
  );
}
