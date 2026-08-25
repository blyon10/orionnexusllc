import Link from "next/link";
import { Container } from "@/components/ui/container";

export default function CheckoutCanceledPage() {
  return (
    <Container className="py-20 text-center">
      <h1 className="font-display text-5xl">Payment not completed</h1>
      <p className="mx-auto mt-4 max-w-md text-sm text-ink-soft">
        Your cart is still available. Inventory reserved for this attempt will be released if the
        Stripe session expires or fails.
      </p>
      <Link href="/checkout" className="mt-8 inline-block text-[11px] uppercase tracking-[0.16em]">
        Return to checkout
      </Link>
    </Container>
  );
}
