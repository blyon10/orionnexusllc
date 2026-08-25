"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navigation, siteConfig } from "@/config/site";
import { Logo } from "@/components/brand/logo";
import { SearchModal } from "@/components/search/search-modal";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { cn } from "@/lib/utils";

export function Header({ cartCount }: { cartCount: number }) {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm transition-all",
          compact ? "py-3" : "py-5",
        )}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </button>
            <nav className="hidden items-center gap-6 text-[11px] uppercase tracking-[0.18em] lg:flex">
              {navigation.slice(1, 5).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "hover:text-olive",
                    pathname === item.href && "text-olive",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <Link
            href="/"
            className="justify-self-center text-ink"
            aria-label={siteConfig.name}
          >
            <Logo />
          </Link>
          <div className="flex items-center justify-end gap-4">
            <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </button>
            <Link href="/account" aria-label="Account" className="hidden sm:inline-flex">
              <UserIcon />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden sm:inline-flex">
              <HeartIcon />
            </Link>
            <button type="button" aria-label="Cart" className="relative" onClick={() => setCartOpen(true)}>
              <BagIcon />
              {cartCount > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center bg-ink px-1 text-[9px] text-paper">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 bg-paper lg:hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-4">
            <span className="text-ink">
              <Logo />
            </span>
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <nav className="flex flex-col gap-5 px-6 py-10 text-sm uppercase tracking-[0.2em]">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link href="/account">Account</Link>
            <Link href="/wishlist">Wishlist</Link>
          </nav>
        </div>
      ) : null}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19" stroke="currentColor" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        d="M12 19s-7-4.4-7-9.2C5 7 6.8 5.5 9 5.5c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.5 4 4.3C19 14.6 12 19 12 19z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path d="M6 8h12l-1 12H7L6 8z" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" stroke="currentColor" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
