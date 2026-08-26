"use client";

import { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";

const KEY = "pasta_stack_cookie_consent";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getSnapshot() {
  return window.localStorage.getItem(KEY);
}

function getServerSnapshot() {
  return "essential";
}

export function CookieBanner() {
  const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const visible = consent === null;
  const persist = useCallback((value: string) => {
    window.localStorage.setItem(KEY, value);
    window.dispatchEvent(new Event("storage"));
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 py-4 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-6 text-ink-soft">
          We use essential cookies to run the store. Analytics and marketing cookies stay off until you opt in.{" "}
          <Link href="/legal/cookies" className="underline">
            Cookie policy
          </Link>
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="w-full border border-ink px-4 py-2 text-[11px] uppercase tracking-[0.16em] sm:w-auto"
            onClick={() => persist("essential")}
          >
            Essential only
          </button>
          <button
            type="button"
            className="w-full bg-ink px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-paper sm:w-auto"
            onClick={() => persist("all")}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
