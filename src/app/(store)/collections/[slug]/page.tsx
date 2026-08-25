import { notFound } from "next/navigation";
import ShopPage from "../../shop/page";
import { prisma } from "@/lib/db";

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const collection = await prisma.collection.findUnique({ where: { slug } }).catch(() => null);
  if (!collection) notFound();
  const query = await searchParams;
  return (
    <ShopPage
      searchParams={Promise.resolve({ ...query, collection: slug })}
    />
  );
}
