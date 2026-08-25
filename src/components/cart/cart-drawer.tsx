"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCartSnapshot, removeCartItem, updateCartItem } from "@/app/actions/cart";
import { formatMoney } from "@/lib/commerce/money";
import { Button } from "@/components/ui/button";
import { calculatePricing } from "@/lib/commerce/pricing";

type CartState = Awaited<ReturnType<typeof getCartSnapshot>>;

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [cart, setCart] = useState<CartState | null>(null);

  useEffect(() => {
    if (!open) return;
    getCartSnapshot().then(setCart).catch(() => setCart(null));
  }, [open]);

  const pricing = cart
    ? calculatePricing({
        lines: cart.items.map((item) => ({
          unitCents: item.unitCents,
          quantity: item.quantity,
        })),
      })
    : null;

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        className={`absolute inset-0 bg-ink/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        aria-label="Close cart"
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[11px] uppercase tracking-[0.2em]">Cart</h2>
          <button type="button" onClick={onClose} className="text-sm">
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {!cart || cart.items.length === 0 ? (
            <p className="text-sm text-ink-soft">Your cart is empty.</p>
          ) : (
            <ul className="space-y-6">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="h-24 w-20 object-cover bg-paper-2" />
                  ) : null}
                  <div className="flex-1">
                    <Link href={`/products/${item.slug}`} className="text-sm" onClick={onClose}>
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-ink-soft">
                      {item.color} / {item.size}
                    </p>
                    <p className="mt-1 text-sm">{formatMoney(item.unitCents)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <label className="sr-only" htmlFor={`qty-${item.id}`}>
                        Quantity
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min={1}
                        max={10}
                        defaultValue={item.quantity}
                        className="w-16 border border-line bg-paper px-2 py-1 text-sm"
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          updateCartItem(item.id, value).then(() =>
                            getCartSnapshot().then(setCart),
                          );
                        }}
                      />
                      <button
                        type="button"
                        className="text-xs uppercase tracking-[0.14em] text-ink-soft"
                        onClick={() =>
                          removeCartItem(item.id).then(() => getCartSnapshot().then(setCart))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-line px-5 py-5 space-y-3">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{formatMoney(pricing?.subtotalCents ?? 0)}</span>
          </div>
          <p className="text-xs text-ink-soft">
            Shipping and tax are calculated at checkout. Prices are confirmed on the server.
          </p>
          <Button className="w-full" onClick={onClose}>
            <Link href="/shop">Continue shopping</Link>
          </Button>
          <Link
            href="/checkout"
            onClick={onClose}
            className="block border border-ink px-6 py-3.5 text-center text-[11px] uppercase tracking-[0.18em]"
          >
            Proceed to checkout
          </Link>
        </div>
      </aside>
    </div>
  );
}
