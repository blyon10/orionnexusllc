import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { logoutUser } from "@/app/actions/auth";
import { ProfileForm } from "@/components/account/auth-forms";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/commerce/money";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/account/login");
  const orders = await prisma.order.findMany({
    where: { customerId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <Container className="py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl">Account</h1>
          <p className="mt-2 text-sm text-ink-soft">{session.user.email}</p>
        </div>
        <form action={logoutUser}>
          <button type="submit" className="text-[11px] uppercase tracking-[0.16em]">
            Sign out
          </button>
        </form>
      </div>
      <nav className="mt-8 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.16em]">
        <Link href="/account">Profile</Link>
        <Link href="/account/orders">Orders</Link>
        <Link href="/account/addresses">Addresses</Link>
        <Link href="/wishlist">Wishlist</Link>
        {session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" ? (
          <Link href="/admin">Admin</Link>
        ) : null}
      </nav>
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl">Profile</h2>
          <div className="mt-6">
            <ProfileForm name={session.user.name ?? ""} />
          </div>
        </section>
        <section>
          <h2 className="font-display text-3xl">Recent orders</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {orders.length === 0 ? (
              <li className="text-ink-soft">No orders yet.</li>
            ) : (
              orders.map((order) => (
                <li key={order.id} className="flex justify-between border-b border-line py-3">
                  <Link href={`/account/orders/${order.id}`}>{order.orderNumber}</Link>
                  <span>
                    {formatMoney(order.totalCents)} · {order.paymentStatus}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </Container>
  );
}
