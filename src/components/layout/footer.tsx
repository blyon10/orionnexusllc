import Link from "next/link";
import { footerNav, siteConfig } from "@/config/site";
import { NewsletterForm } from "@/components/layout/newsletter-form";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <p className="font-display text-3xl tracking-[0.28em]">{siteConfig.name}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-ink-soft">
            {siteConfig.legalName}
          </p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink-soft">
            {siteConfig.description}
          </p>
          <NewsletterForm />
        </div>
        <FooterColumn title="Shop" items={footerNav.shop} />
        <FooterColumn title="Company" items={footerNav.company} />
        <div>
          <FooterColumn title="Help" items={footerNav.help} />
          <div className="mt-8">
            <FooterColumn title="Legal" items={footerNav.legal} />
          </div>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-[11px] uppercase tracking-[0.16em] text-ink-soft">
        {`© ${new Date().getFullYear()} ${siteConfig.legalName}. ${siteConfig.address}.`}
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">{title}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="hover:text-olive">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
