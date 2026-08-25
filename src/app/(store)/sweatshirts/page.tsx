import ShopPage from "../shop/page";

export default async function SweatshirtsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <ShopPage
      searchParams={Promise.resolve({ ...params, category: "sweatshirts" })}
    />
  );
}
