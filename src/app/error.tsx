"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Something went wrong</p>
      <h1 className="mt-4 font-display text-5xl">The studio had to pause.</h1>
      <p className="mt-4 max-w-md text-sm text-ink-soft">
        Please try again. If this continues, contact support from the contact page.
      </p>
      <div className="mt-8 flex gap-4">
        <button type="button" onClick={reset} className="text-[11px] uppercase tracking-[0.16em]">
          Try again
        </button>
        <Link href="/" className="text-[11px] uppercase tracking-[0.16em]">
          Home
        </Link>
      </div>
    </div>
  );
}
