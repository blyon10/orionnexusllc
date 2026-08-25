import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { logoutUser } from "@/app/actions/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="min-h-full bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/admin" className="text-[11px] uppercase tracking-[0.2em]">
            Admin
          </Link>
          <nav className="flex gap-4 text-[11px] uppercase tracking-[0.16em]">
            <Link href="/admin">Dashboard</Link>
            <Link href="/admin/products">Products</Link>
            <Link href="/admin/orders">Orders</Link>
            <Link href="/admin/customers">Customers</Link>
            <Link href="/admin/settings">Settings</Link>
            <Link href="/">Store</Link>
            <form action={logoutUser}>
              <button type="submit">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-10">{children}</div>
    </div>
  );
}
