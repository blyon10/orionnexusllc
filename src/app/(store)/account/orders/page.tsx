import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/commerce/money";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/account/login");
  const orders = await prisma.order.findMany({
    where: { customerId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Orders</h1>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {orders.map((order) => (
          <li key={order.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div>
              <Link href={`/account/orders/${order.id}`} className="text-sm">
                {order.orderNumber}
              </Link>
              <p className="text-xs text-ink-soft">
                {order.createdAt.toLocaleDateString()} · {order.items.length} items
              </p>
            </div>
            <p className="text-sm">
              {formatMoney(order.totalCents)} · {order.paymentStatus} · {order.fulfillmentStatus}
            </p>
          </li>
        ))}
      </ul>
      {orders.length === 0 ? (
        <p className="mt-8 text-sm text-ink-soft">No orders yet.</p>
      ) : null}
    </Container>
  );
}
