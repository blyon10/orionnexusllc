import { connection } from "next/server";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { getCartSnapshot } from "@/app/actions/cart";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  let cartCount = 0;
  try {
    const cart = await getCartSnapshot();
    cartCount = cart.count;
  } catch {
    cartCount = 0;
  }

  return (
    <div className="flex min-h-full flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.email,
        }}
      />
      <Header cartCount={cartCount} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieBanner />
    </div>
  );
}
