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
        heading: "Information we collect",
        body: "We collect information needed to operate the store, including account details, contact information, shipping details, order history, and messages submitted through the contact form.",
      },
      {
        heading: "Payments and service providers",
        body: "Payment card data is processed by Stripe. We do not store full card numbers on our servers. We may use trusted service providers for checkout, email, analytics, fraud prevention, and order fulfillment.",
      },
      {
        heading: "How we use information",
        body: "We use customer information to process orders, provide support, improve the storefront, prevent fraud, and communicate about purchases or account activity.",
      },
      {
        heading: "Contact",
        body: `Privacy requests may be sent to ${siteConfig.email}. Legal entity: ${siteConfig.legalName}, ${siteConfig.address}.`,
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Store operator",
        body: `${siteConfig.name} is operated by ${siteConfig.legalName}, a ${siteConfig.registrationState}-registered ${siteConfig.businessType}. By using this website, you agree to these terms and the policies linked in the footer.`,
      },
      {
        heading: "Orders",
        body: "An order is formed when payment is confirmed by Stripe and recorded by the server webhook, not when the success page loads.",
      },
      {
        heading: "Product information",
        body: "We make reasonable efforts to display product descriptions, sizes, prices, availability, and images accurately. Availability may change before checkout is complete.",
      },
      {
        heading: "Customer support",
        body: `Questions about orders, shipping, returns, or account access may be sent to ${siteConfig.email} during ${siteConfig.hours}.`,
      },
    ],
  },
  refund: {
    title: "Refund Policy",
    sections: [
      {
        heading: "Refund timing",
        body: `Approved refunds are issued to the original payment method. Refunds are typically processed within ${siteConfig.refundTime}. Your bank or card issuer may require additional time to post the credit.`,
      },
      {
        heading: "Eligible refunds",
        body: "Refund eligibility depends on the item condition, order status, and return approval. Shipping charges may be non-refundable unless the return is caused by an order error or damaged item.",
      },
      {
        heading: "Damaged or incorrect items",
        body: `If an item arrives damaged or incorrect, contact ${siteConfig.email} with your order number and photos so our support team can review the issue.`,
      },
    ],
  },
  returns: {
    title: "Return Policy",
    sections: [
      {
        heading: "Return window",
        body: `Eligible items may be returned within ${siteConfig.returnWindow}. Items must be unused, unwashed, undamaged, and returned with original packaging when possible.`,
      },
      {
        heading: "How to start a return",
        body: `Email ${siteConfig.email} with your order number, the item you want to return, and the reason for return. We will review the request and provide return instructions.`,
      },
      {
        heading: "Non-returnable items",
        body: "Final sale items, gift cards, and items damaged through wear, washing, or misuse may not be eligible for return.",
      },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    sections: [
      {
        heading: "Processing time",
        body: `Orders are typically processed within ${siteConfig.processingTime}. Orders placed on weekends or holidays begin processing on the next business day.`,
      },
      {
        heading: "Delivery estimates",
        body: `Estimated delivery is ${siteConfig.deliveryTime} for U.S. addresses. Delivery timelines may vary because of carrier volume, weather, address issues, or other service disruptions.`,
      },
      {
        heading: "Tracking",
        body: "When tracking is available, customers receive shipping updates by email. Contact support with your order number if you need help locating a shipment.",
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
      <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">
        {siteConfig.legalName} policy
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
