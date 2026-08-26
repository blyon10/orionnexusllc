import Image from "next/image";
import { Breadcrumbs, Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export default function AboutPage() {
  return (
    <Container className="py-10">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "About" }]} />
      <h1 className="mt-6 font-display text-6xl">About {siteConfig.name}</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <div className="space-y-6 text-sm leading-7 text-ink-soft">
          <p>
            {siteConfig.name} is the apparel storefront of {siteConfig.legalName}, a
            {" "}{siteConfig.registrationState}-registered {siteConfig.businessType}. The store focuses
            on premium everyday T-shirts, sweatshirts, and seasonal apparel designed for comfort,
            durability, and clean visual identity.
          </p>
          <p>
            Customer support is available at {siteConfig.email} and {siteConfig.phone} during
            {" "}{siteConfig.hours}. Orders are processed with clear product information, tracked
            shipping options, and published return and refund policies.
          </p>
        </div>
        <div className="relative min-h-80 overflow-hidden bg-paper-2">
          <Image
            src="/brand/about-studio.png"
            alt="ORION studio workroom"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>
      </div>
      <dl className="mt-16 grid gap-8 text-sm md:grid-cols-2">
        {[
          ["Legal company name", siteConfig.legalName],
          ["Business type", siteConfig.businessType],
          ["Registration", `${siteConfig.registrationState}, formed ${siteConfig.formationDate}`],
          ["Business address", siteConfig.address],
          ["Mission", "Make everyday clothing that lasts in the wardrobe, not only in a campaign."],
          ["Vision", "A small, coherent catalog rather than a disposable assortment."],
          ["Product philosophy", "Fit, fabric, and finish before decoration."],
          ["Quality standards", "Weight, shrinkage, and colorfastness are specified per style."],
          ["Materials", "Cotton jerseys and cotton-rich fleeces."],
          ["Fulfillment", "Orders are prepared with tracked shipping for U.S. customers."],
          ["Email", siteConfig.email],
          ["Phone", siteConfig.phone],
          ["Support hours", siteConfig.hours],
        ].map(([term, detail]) => (
          <div key={term}>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">{term}</dt>
            <dd className="mt-1">{detail}</dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}
