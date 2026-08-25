"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SIZES } from "@/config/commerce";
import { formatMoney } from "@/lib/commerce/money";

type Facets = {
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  minPrice: number;
  maxPrice: number;
};

export function ShopFilters({ facets }: { facets: Facets }) {
  const router = useRouter();
  const params = useSearchParams();

  function toggle(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    const current = next.getAll(key);
    if (current.includes(value)) {
      next.delete(key);
      current.filter((item) => item !== value).forEach((item) => next.append(key, item));
    } else {
      next.append(key, value);
    }
    next.delete("page");
    router.push(`?${next.toString()}`);
  }

  return (
    <aside className="space-y-8">
      <details open className="lg:hidden">
        <summary className="cursor-pointer text-[11px] uppercase tracking-[0.18em]">
          Filters
        </summary>
        <div className="mt-6 space-y-8">{filters()}</div>
      </details>
      <div className="hidden space-y-8 lg:block">{filters()}</div>
    </aside>
  );

  function filters() {
    return (
      <>
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Size</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(facets.sizes.length ? facets.sizes : SIZES).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggle("size", size)}
                className={`border px-3 py-1 text-xs ${params.getAll("size").includes(size) ? "border-ink bg-ink text-paper" : "border-line"}`}
              >
                {size}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Color</h2>
          <div className="mt-3 space-y-2">
            {facets.colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => toggle("color", color.name)}
                className="flex items-center gap-2 text-sm"
              >
                <span className="h-3 w-3 border border-line" style={{ background: color.hex }} />
                <span className={params.getAll("color").includes(color.name) ? "underline" : ""}>
                  {color.name}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Availability</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <button type="button" onClick={() => toggle("availability", "in_stock")}>
              In stock
            </button>
            <button type="button" onClick={() => toggle("availability", "out_of_stock")}>
              Out of stock
            </button>
          </div>
        </section>
        <p className="text-xs text-ink-soft">
          Price range {formatMoney(facets.minPrice)} – {formatMoney(facets.maxPrice)}
        </p>
      </>
    );
  }
}
