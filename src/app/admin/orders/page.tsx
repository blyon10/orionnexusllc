import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/commerce/money";
import { refundOrder, updateFulfillment } from "../actions";
import type { FulfillmentStatus } from "@prisma/client";

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <h1 className="font-display text-4xl">Orders</h1>
      <div className="mt-8 space-y-6">
        {orders.map((order) => (
          <article key={order.id} className="border border-line p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                {order.orderNumber} · {order.email}
              </p>
              <p>
                {formatMoney(order.totalCents)} · {order.paymentStatus}
              </p>
            </div>
            <p className="mt-2 text-ink-soft">
              {order.shippingName}, {order.shippingLine1}, {order.shippingCity}{" "}
              {order.shippingPostal}
            </p>
            <ul className="mt-3 text-ink-soft">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name} ({item.sku})
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {(["UNFULFILLED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as FulfillmentStatus[]).map(
                (status) => (
                  <form key={status} action={updateFulfillment.bind(null, order.id, status)}>
                    <button
                      type="submit"
                      className={`border px-3 py-1 text-[11px] uppercase tracking-[0.12em] ${order.fulfillmentStatus === status ? "border-ink bg-ink text-paper" : "border-line"}`}
                    >
                      {status}
                    </button>
                  </form>
                ),
              )}
              {order.paymentStatus === "PAID" ? (
                <form action={refundOrder.bind(null, order.id)}>
                  <button type="submit" className="border border-sale px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-sale">
                    Refund
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
