import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/account/login");
  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
  });
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Addresses</h1>
      {addresses.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">
          No saved addresses yet. Addresses collected at checkout can be saved here in a later
          iteration of account settings.
        </p>
      ) : (
        <ul className="mt-8 space-y-4 text-sm">
          {addresses.map((address) => (
            <li key={address.id} className="border border-line p-4">
              <p>{address.name}</p>
              <p>
                {address.line1}, {address.city} {address.postal}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
