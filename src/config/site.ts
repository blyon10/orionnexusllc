export const siteConfig = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME ?? "ORION",
  legalName:
    process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME ?? "Orion Nexus LLC",
  tagline: "Designed to Be Worn.",
  description:
    "Premium everyday apparel designed for comfort, individuality, and timeless style.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://orionnexusllc.netlify.app",
  email:
    process.env.NEXT_PUBLIC_COMPANY_EMAIL ??
    "orion.nexus.seller@gmail.com",
  phone:
    process.env.NEXT_PUBLIC_COMPANY_PHONE ??
    "+1 (970) 964-9052",
  address:
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS ??
    "1314 Laurenwood Way, Littleton, CO 80129",
  hours:
    process.env.NEXT_PUBLIC_COMPANY_HOURS ??
    "Monday-Friday, 9:00 AM-5:00 PM Mountain Time",
  businessType: "Limited Liability Company",
  registrationState: "Colorado",
  formationDate: "06/19/2024",
  processingTime: "1-3 business days",
  deliveryTime: "3-7 business days after processing",
  returnWindow: "30 days from delivery",
  refundTime: "5-10 business days after an approved return is received and inspected",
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
