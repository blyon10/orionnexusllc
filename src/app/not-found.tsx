import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">404</p>
      <h1 className="mt-4 font-display text-5xl">This page has been archived.</h1>
      <p className="mt-4 max-w-md text-sm text-ink-soft">
        The URL does not match a product, collection, or page in {siteConfig.name}.
      </p>
      <Link href="/shop" className="mt-8 text-[11px] uppercase tracking-[0.16em]">
        Return to the shop
      </Link>
    </div>
  );
}
