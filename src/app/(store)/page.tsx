import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { ProductGrid } from "@/components/product/product-card";
import { siteConfig } from "@/config/site";
import {
  getBestsellers,
  getFeaturedProducts,
} from "@/lib/queries/products";
import { getWishlistProductIds } from "@/app/actions/wishlist";

export default async function HomePage() {
  let featured: Awaited<ReturnType<typeof getFeaturedProducts>> = [];
  let bestsellers: Awaited<ReturnType<typeof getBestsellers>> = [];
  let wishlisted: string[] = [];
  try {
    [featured, bestsellers, wishlisted] = await Promise.all([
      getFeaturedProducts(8),
      getBestsellers(4),
      getWishlistProductIds(),
    ]);
  } catch {
    featured = [];
    bestsellers = [];
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-paper-2">
        <div className="mx-auto grid min-h-[78vh] max-w-7xl items-end px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:gap-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-ink-soft">
              American holidays
            </p>
            <h1 className="mt-4 max-w-xl font-display text-5xl leading-[0.92] sm:text-7xl lg:text-8xl">
              {siteConfig.tagline}
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-ink-soft">
              {siteConfig.description}
            </p>
            <dl className="mt-8 grid max-w-xl grid-cols-1 gap-x-6 gap-y-4 border-y border-line py-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["Legal entity", siteConfig.legalName],
                    ["Based in", "Los Angeles, CA"],
                    ["Support", siteConfig.email],
                    ["Shipping", "United States"],
                  ].map(([term, detail]) => (
                <div key={term} className="min-w-0">
                      <dt className="uppercase tracking-[0.16em] text-ink-soft">{term}</dt>
                  <dd className="mt-1 break-words leading-5">{detail}</dd>
                    </div>
                  ))}
                </dl>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <Link
                href="/shop"
                className="bg-ink px-6 py-3.5 text-center text-[11px] uppercase tracking-[0.18em] text-paper"
              >
                Shop collection
              </Link>
              <Link
                href="/t-shirts"
                className="border border-ink px-6 py-3.5 text-center text-[11px] uppercase tracking-[0.18em]"
              >
                Explore T-Shirts
              </Link>
            </div>
          </div>
          <div className="relative mt-16 hidden aspect-[4/5] overflow-hidden bg-paper-2 lg:block">
            <Image
              src="/products/independent-tee.png"
              alt="PASTA STACK Independent Tee, July 4 constellation print"
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>
        </div>
      </section>

      <Container className="py-20">
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Categories</p>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            { href: "/t-shirts", label: "T-Shirts", note: "Holiday cotton" },
            { href: "/sweatshirts", label: "Sweatshirts", note: "Holiday fleece" },
            { href: "/shop?availability=in_stock", label: "New arrivals", note: "This season" },
            { href: "/shop?sort=bestselling", label: "Best sellers", note: "Most worn" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group min-h-52 border border-line p-6 transition-colors hover:bg-ink hover:text-paper"
            >
              <p className="font-display text-4xl">{item.label}</p>
              <p className="mt-8 text-xs uppercase tracking-[0.16em] opacity-70">
                {item.note}
              </p>
            </Link>
          ))}
        </div>
      </Container>

      <Container className="py-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Selected</p>
            <h2 className="mt-2 font-display text-4xl">Featured products</h2>
          </div>
          <Link href="/shop" className="text-[11px] uppercase tracking-[0.16em]">
            Shop all
          </Link>
        </div>
        <ProductGrid products={featured} wishlisted={wishlisted} />
      </Container>

      <section className="mt-20 border-y border-line bg-ink text-paper">
        <Container className="grid gap-12 py-20 lg:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-paper/60">The studio</p>
            <h2 className="mt-4 font-display text-5xl">Made to be worn, not archived.</h2>
          </div>
          <div className="space-y-5 text-sm leading-7 text-paper/80">
            <p>
              We design a small set of apparel pieces with a long life in mind: honest materials,
              considered fits, and a visual language that does not expire with a season.
            </p>
            <p>
              {`Cotton is sourced for hand feel and durability. Fleece is specified by weight, not trend. ${siteConfig.name} is the storefront of ${siteConfig.legalName}, based in Los Angeles, California.`}
            </p>
            <Link href="/about" className="inline-block uppercase tracking-[0.16em] text-[11px]">
              Read the story
            </Link>
          </div>
        </Container>
      </section>

      <section className="relative min-h-[50vh] overflow-hidden">
        <Image
          src="/products/harvest-moon-hoodie.png"
          alt="PASTA STACK Harvest Moon Hoodie, Halloween night print"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-ink/35" />
        <Container className="relative flex min-h-[50vh] items-end py-16 text-paper">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em]">Current collection</p>
            <h2 className="mt-3 font-display text-6xl">American Calendar</h2>
            <Link
              href="/collections/essentials"
              className="mt-8 inline-block border border-paper px-6 py-3 text-[11px] uppercase tracking-[0.18em]"
            >
              Enter the collection
            </Link>
          </div>
        </Container>
      </section>

      <Container className="py-20">
        <h2 className="mb-8 font-display text-4xl">Best sellers</h2>
        <ProductGrid products={bestsellers} wishlisted={wishlisted} />
      </Container>

      <Container className="grid gap-px border border-line bg-line py-0 md:grid-cols-5">
        {[
          { title: "U.S. business", body: `${siteConfig.legalName}, registered in ${siteConfig.registrationState}.` },
          { title: "Premium materials", body: "Specified cotton and fleece weights." },
          { title: "Secure checkout", body: "Payments processed by Stripe." },
          { title: "Tracked shipping", body: `${siteConfig.processingTime}; ${siteConfig.deliveryTime}.` },
          { title: "Clear returns", body: `${siteConfig.returnWindow} on eligible items.` },
        ].map((item) => (
          <div key={item.title} className="bg-paper p-6">
            <p className="text-sm">{item.title}</p>
            <p className="mt-2 text-xs leading-5 text-ink-soft">{item.body}</p>
          </div>
        ))}
      </Container>

      <Container className="py-20">
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Studio notes</p>
        <h2 className="mt-2 font-display text-4xl">From the making of a season</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { src: "/products/independent-tee.png", alt: "Independent Tee, July 4" },
            { src: "/products/harvest-moon-hoodie.png", alt: "Harvest Moon Hoodie, Halloween" },
            { src: "/products/winter-solstice-tee.png", alt: "Winter Solstice Tee, Christmas" },
            { src: "/products/quiet-heart-tee.png", alt: "Quiet Heart Tee, Valentine's Day" },
          ].map((item) => (
            <div key={item.src} className="relative aspect-square overflow-hidden bg-paper-2">
              <Image src={item.src} alt={item.alt} fill className="object-cover" sizes="25vw" />
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-ink-soft">
          Product imagery and catalog details are maintained for {siteConfig.legalName}.
        </p>
      </Container>
    </>
  );
}
