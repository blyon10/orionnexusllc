import { requireAdmin } from "@/lib/admin";
import { siteConfig } from "@/config/site";
import { shippingConfig, taxConfig } from "@/config/commerce";

export default async function AdminSettingsPage() {
  await requireAdmin();
  return (
    <div className="max-w-2xl space-y-6 text-sm leading-7">
      <h1 className="font-display text-4xl">Settings</h1>
      <p>
        Storefront settings are environment-driven so the company can replace placeholders without
        inventing legal identity.
      </p>
      <dl className="space-y-3">
        <div>
          <dt className="text-ink-soft">Display name</dt>
          <dd>{siteConfig.name}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Legal name</dt>
          <dd>{siteConfig.legalName}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Contact email</dt>
          <dd>{siteConfig.email}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Shipping flat rate</dt>
          <dd>{shippingConfig.standardCents} cents</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Tax rate (bps)</dt>
          <dd>{taxConfig.rateBps}</dd>
        </div>
      </dl>
    </div>
  );
}
