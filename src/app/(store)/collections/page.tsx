import Link from "next/link";
import { Breadcrumbs, Container } from "@/components/ui/container";
import { prisma } from "@/lib/db";

export default async function CollectionsPage() {
  const collections = await prisma.collection
    .findMany({ orderBy: { sortOrder: "asc" } })
    .catch(() => []);

  return (
    <Container className="py-10">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Collections" }]} />
      <h1 className="mt-6 font-display text-5xl">Collections</h1>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            href={`/collections/${collection.slug}`}
            className="min-h-56 border border-line p-8 hover:bg-ink hover:text-paper"
          >
            <p className="text-[11px] uppercase tracking-[0.18em] opacity-70">Collection</p>
            <h2 className="mt-4 font-display text-4xl">{collection.name}</h2>
            <p className="mt-4 max-w-sm text-sm opacity-80">{collection.description}</p>
          </Link>
        ))}
      </div>
    </Container>
  );
}
