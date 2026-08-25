import Link from "next/link";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  let orderNumber: string | null = null;
  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      const orderId = session.metadata?.orderId ?? session.client_reference_id;
      if (orderId) {
        const order = await prisma.order.findUnique({ where: { id: orderId } });
        orderNumber = order?.orderNumber ?? null;
      }
    } catch {
      orderNumber = null;
    }
  }

  return (
    <Container className="py-20 text-center">
      <h1 className="font-display text-5xl">Thank you</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-ink-soft">
        Payment confirmation is processed by Stripe webhooks, not this page. If payment succeeded,
        you will receive an email. {orderNumber ? `Order ${orderNumber} is on file.` : null}
      </p>
      <Link href="/account/orders" className="mt-8 inline-block text-[11px] uppercase tracking-[0.16em]">
        View orders
      </Link>
    </Container>
  );
}
