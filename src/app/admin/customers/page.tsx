import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";

export default async function AdminCustomersPage() {
  await requireAdmin();
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <h1 className="font-display text-4xl">Customers</h1>
      <table className="mt-8 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2">Email</th>
            <th>Name</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id} className="border-b border-line">
              <td className="py-3">{customer.email}</td>
              <td>{customer.name}</td>
              <td>{customer._count.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
