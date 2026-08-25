import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

const pages: Record<
  string,
  { title: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Placeholder",
        body: "This is a structural privacy policy for the storefront. It is not legal advice and must be replaced with counsel-reviewed text before launch.",
      },
      {
        heading: "What we collect",
        body: "Account details, order information, and messages you send through the contact form. Payment card data is handled by Stripe and is not stored on this server.",
      },
      {
        heading: "Contact",
        body: `Privacy requests: ${siteConfig.email}. Legal entity: ${siteConfig.legalName}.`,
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Placeholder",
        body: "These terms are a template for navigation and layout only. They are not a substitute for a legally reviewed agreement.",
      },
      {
        heading: "Orders",
        body: "An order is formed when payment is confirmed by Stripe and recorded by the server webhook, not when the success page loads.",
      },
    ],
  },
  refund: {
    title: "Refund Policy",
    sections: [
      {
        heading: "Placeholder",
        body: "Refund windows, restocking rules, and exceptions must be supplied by the company and reviewed by counsel. This page exists so the policy URL can be published later.",
      },
    ],
  },
  returns: {
    title: "Return Policy",
    sections: [
      {
        heading: "Placeholder",
        body: "Return eligibility, condition requirements, and how to start a return should replace this text before the store accepts live orders.",
      },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    sections: [
      {
        heading: "Placeholder",
        body: "Carrier, origin warehouse, and country-specific rates are configuration values. Do not treat the current flat rate as a commercial commitment until operations confirms it.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    sections: [
      {
        heading: "Essential cookies",
        body: "We use essential cookies for authentication, cart persistence, and security. Analytics and marketing cookies are not loaded unless you opt in.",
      },
    ],
  },
};

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) {
    return (
      <Container className="py-20">
        <h1 className="font-display text-4xl">Policy not found</h1>
      </Container>
    );
  }
  return (
    <Container className="py-10">
      <p className="text-[11px] uppercase tracking-[0.18em] text-sale">
        Not legal advice — replace before launch
      </p>
      <h1 className="mt-4 font-display text-5xl">{page.title}</h1>
      <div className="mt-10 max-w-2xl space-y-8 text-sm leading-7">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl">{section.heading}</h2>
            <p className="mt-2 text-ink-soft">{section.body}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
