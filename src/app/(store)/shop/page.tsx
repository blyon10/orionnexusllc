import Link from "next/link";
import { ProductGrid } from "@/components/product/product-card";
import { Breadcrumbs, Container } from "@/components/ui/container";
import { ShopFilters } from "@/components/shop/shop-filters";
import { sortOptions, type SortValue } from "@/config/commerce";
import { getFilterFacets, listProducts } from "@/lib/queries/products";
import { getWishlistProductIds } from "@/app/actions/wishlist";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const category = first(params.category);
  const collection = first(params.collection);
  const search = first(params.q);
  const sort = (first(params.sort) as SortValue | undefined) ?? "featured";
  const page = Number(first(params.page) ?? "1");
  const sizes = asList(params.size);
  const colors = asList(params.color);
  const availability = first(params.availability) as "in_stock" | "out_of_stock" | undefined;

  let listing: Awaited<ReturnType<typeof listProducts>> = {
    items: [],
    total: 0,
    page: 1,
    pageSize: 12,
    pageCount: 0,
  };
  let facets: Awaited<ReturnType<typeof getFilterFacets>> = {
    sizes: [],
    colors: [],
    minPrice: 0,
    maxPrice: 0,
  };
  let wishlisted: string[] = [];
  try {
    [listing, facets, wishlisted] = await Promise.all([
      listProducts({
        category,
        collection,
        search,
        sort,
        page,
        sizes,
        colors,
        availability,
      }),
      getFilterFacets(category, collection),
      getWishlistProductIds(),
    ]);
  } catch {
    listing = { items: [], total: 0, page: 1, pageSize: 12, pageCount: 0 };
  }

  const title = collection
    ? collection
    : category === "t-shirts"
      ? "T-Shirts"
      : category === "sweatshirts"
        ? "Sweatshirts"
        : "Shop";

  return (
    <Container className="py-10">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { label: title },
        ]}
      />
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-5xl capitalize">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft">{listing.total} pieces</p>
        </div>
        <form className="flex items-center gap-3 text-sm">
          <label htmlFor="sort">Sort</label>
          <select
            id="sort"
            name="sort"
            defaultValue={sort}
            className="border border-line bg-paper px-3 py-2"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </form>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <ShopFilters facets={facets} />
        <div>
          <ProductGrid products={listing.items} wishlisted={wishlisted} />
          {listing.pageCount > 1 ? (
            <div className="mt-10 flex justify-center gap-2">
              {Array.from({ length: listing.pageCount }, (_, index) => {
                const number = index + 1;
                const query = new URLSearchParams();
                if (category) query.set("category", category);
                if (collection) query.set("collection", collection);
                if (search) query.set("q", search);
                if (sort) query.set("sort", sort);
                query.set("page", String(number));
                return (
                  <Link
                    key={number}
                    href={`?${query.toString()}`}
                    className={`px-3 py-2 text-sm ${number === listing.page ? "bg-ink text-paper" : "border border-line"}`}
                  >
                    {number}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </Container>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function asList(value: string | string[] | undefined) {
  if (!value) return [];
  return (Array.isArray(value) ? value : value.split(",")).filter(Boolean);
}
