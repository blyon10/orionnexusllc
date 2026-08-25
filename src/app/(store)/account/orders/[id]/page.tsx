import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/commerce/money";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/account/login");
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, customerId: session.user.id },
    include: { items: true },
  });
  if (!order) notFound();
  return (
    <Container className="py-12">
      <h1 className="font-display text-4xl">{order.orderNumber}</h1>
      <p className="mt-2 text-sm text-ink-soft">
        {order.paymentStatus} · {order.fulfillmentStatus}
      </p>
      <ul className="mt-8 space-y-3 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between">
            <span>
              {item.quantity} × {item.name} ({item.color}/{item.size})
            </span>
            <span>{formatMoney(item.totalCents)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm">Total {formatMoney(order.totalCents)}</p>
    </Container>
  );
}
