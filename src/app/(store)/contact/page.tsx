import { Breadcrumbs, Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <Container className="py-10">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Contact" }]} />
      <div className="mt-8 grid gap-16 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl">Contact</h1>
          <dl className="mt-8 space-y-4 text-sm">
            <div>
              <dt className="text-ink-soft">Company</dt>
              <dd>{siteConfig.legalName}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Email</dt>
              <dd>{siteConfig.email}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Phone</dt>
              <dd>{siteConfig.phone}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Address</dt>
              <dd>{siteConfig.address}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Hours</dt>
              <dd>{siteConfig.hours}</dd>
            </div>
          </dl>
          <div className="mt-12">
            <h2 className="font-display text-3xl">FAQ</h2>
            <ul className="mt-4 space-y-4 text-sm leading-6">
              <li>
                <p className="font-medium">When will my order ship?</p>
                <p className="text-ink-soft">
                  Shipping timelines are placeholders until carrier accounts and warehouses are configured.
                </p>
              </li>
              <li>
                <p className="font-medium">How do I start a return?</p>
                <p className="text-ink-soft">
                  Use this form with your order number. The published return policy is a legal placeholder.
                </p>
              </li>
            </ul>
          </div>
        </div>
        <ContactForm />
      </div>
    </Container>
  );
}
