"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/commerce/money";

type Result = {
  slug: string;
  name: string;
  priceCents: number;
  image: string | null;
};

const KEY = "pasta_stack_recent_searches";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getSnapshot() {
  return window.localStorage.getItem(KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const recent = JSON.parse(stored) as string[];

  useEffect(() => {
    if (!open) return;
    const timeout = window.setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = (await response.json()) as { results: Result[] };
      setResults(data.results ?? []);
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [query, open]);

  function remember(value: string) {
    const next = [value, ...recent.filter((item) => item !== value)].slice(0, 6);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-paper/96">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex items-center justify-between">
          <p className="text-[11px] uppercase tracking-[0.2em]">Search</p>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products, SKUs, collections"
          className="mt-6 w-full border-b border-ink bg-transparent py-3 font-display text-3xl outline-none"
        />
        {query.trim().length < 2 && recent.length > 0 ? (
          <div className="mt-8">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Recent</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {recent.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="border border-line px-3 py-1 text-sm"
                  onClick={() => setQuery(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <ul className="mt-8 divide-y divide-line">
          {results.map((result) => (
            <li key={result.slug}>
              <Link
                href={`/products/${result.slug}`}
                className="flex items-center gap-4 py-4"
                onClick={() => {
                  remember(query);
                  onClose();
                }}
              >
                {result.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.image} alt="" className="h-16 w-14 object-cover bg-paper-2" />
                ) : null}
                <span className="flex-1">{result.name}</span>
                <span className="text-sm">{formatMoney(result.priceCents)}</span>
              </Link>
            </li>
          ))}
        </ul>
        {query.trim().length >= 2 && results.length === 0 ? (
          <p className="mt-10 text-sm text-ink-soft">No products found for “{query}”.</p>
        ) : null}
        {query.trim().length >= 2 ? (
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            className="mt-8 inline-block text-[11px] uppercase tracking-[0.16em]"
            onClick={() => {
              remember(query);
              onClose();
            }}
          >
            View all results
          </Link>
        ) : null}
      </div>
    </div>
  );
}
