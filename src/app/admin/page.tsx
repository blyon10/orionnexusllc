import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/commerce/money";

export default async function AdminHomePage() {
  await requireAdmin();
  const [orders, products, customers, paid] = await Promise.all([
    prisma.order.count(),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { totalCents: true, createdAt: true, orderNumber: true, email: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);
  const revenue = paid.reduce((sum, order) => sum + order.totalCents, 0);

  return (
    <div>
      <h1 className="font-display text-4xl">Dashboard</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {[
          ["Revenue (paid)", formatMoney(revenue)],
          ["Orders", String(orders)],
          ["Products", String(products)],
          ["Customers", String(customers)],
        ].map(([label, value]) => (
          <div key={label} className="border border-line p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">{label}</p>
            <p className="mt-2 font-display text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-12 font-display text-3xl">Recent paid orders</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {paid.map((order) => (
          <li key={order.orderNumber} className="flex justify-between py-3 text-sm">
            <Link href="/admin/orders">{order.orderNumber}</Link>
            <span>
              {order.email} · {formatMoney(order.totalCents)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
