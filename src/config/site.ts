export const siteConfig = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME ?? "ORION",
  legalName:
    process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME ?? "Orion Nexus LLC",
  tagline: "Designed to Be Worn.",
  description:
    "Premium everyday apparel designed for comfort, individuality, and timeless style.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email:
    process.env.NEXT_PUBLIC_COMPANY_EMAIL ??
    "[Email — not yet provided]",
  phone:
    process.env.NEXT_PUBLIC_COMPANY_PHONE ??
    "[Phone — not yet provided]",
  address:
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS ??
    "1314 Laurenwood Way, Littleton, CO 80129",
  hours:
    process.env.NEXT_PUBLIC_COMPANY_HOURS ??
    "[Business hours — not yet provided]",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  socialNote:
    "Social links are omitted until official company accounts are provided.",
  currency: "usd",
  locale: "en-US",
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/t-shirts", label: "T-Shirts" },
  { href: "/sweatshirts", label: "Sweatshirts" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNav = {
  shop: [
    { href: "/shop", label: "All products" },
    { href: "/t-shirts", label: "T-Shirts" },
    { href: "/sweatshirts", label: "Sweatshirts" },
    { href: "/collections", label: "Collections" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/account", label: "Account" },
  ],
  help: [
    { href: "/legal/shipping", label: "Shipping" },
    { href: "/legal/returns", label: "Returns" },
    { href: "/legal/refund", label: "Refunds" },
    { href: "/size-guide", label: "Size guide" },
  ],
  legal: [
    { href: "/legal/privacy", label: "Privacy" },
    { href: "/legal/terms", label: "Terms" },
    { href: "/legal/cookies", label: "Cookies" },
  ],
} as const;
