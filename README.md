# PASTA STACK — Stars and Stripes Pasta Stack LLC

Premium apparel storefront for **Stars and Stripes Pasta Stack LLC** (tees, sweatshirts, collections). Built as a production-shaped Next.js application: catalog, cart, Stripe Checkout, orders, accounts, and a role-protected admin.

Legal pages are templates, not legal advice. Do not treat them as counsel-reviewed.

## Company identity

Values taken from `info-business.txt` and environment variables:

- Storefront name: **PASTA STACK**
- Legal name: **Stars and Stripes Pasta Stack LLC**
- Address: **2863 E 11th St, Los Angeles, CA 90023**
- Email: **seller.pastastack.usa@outlook.com**
- Phone: **+1 (334) 369-0808**
- Hours: **Monday-Friday, 9:00 AM-5:00 PM Mountain Time**

## Features

- Editorial storefront: home, shop, category URLs, collections, product detail
- Variants (size/color), inventory, filters, sort, search, wishlist
- Cookie-backed guest cart, merge on login, cart drawer
- Stripe Checkout Sessions with webhook fulfillment and idempotency
- Server-side price, coupon, shipping, and tax calculation
- Customer accounts (email/password, optional Google, password reset)
- Admin dashboard: products, inventory, orders, refunds, customers
- SEO: metadata, sitemap, robots, JSON-LD
- Email provider abstraction (console in development, Resend when configured)
- Product import adapters: CSV, JSON, authorized Etsy stub (no scraping)

## Technology stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- PostgreSQL + Prisma
- Auth.js (NextAuth v5)
- Stripe Node SDK
- Vitest + Playwright

## Architecture

```
Browser
  → Next.js App Router (RSC + Server Actions)
      → PostgreSQL (Prisma)
      → Stripe Checkout + Webhooks
      → Email provider
```

Payment is never marked paid from the success page. `checkout.session.completed` and `checkout.session.async_payment_succeeded` fulfill only when `payment_status` is not `unpaid`. Duplicate Stripe event IDs are ignored.

## Installation

```bash
npm install
copy .env.example .env
npm run db:up
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Windows PowerShell: `Copy-Item .env.example .env`

`npm run db:up` starts an embedded local PostgreSQL (no Docker required). Leave that process running. If Docker is available, `docker compose up -d` is an alternative.

Open http://localhost:3000

Seed accounts (development only):

- Admin: `admin@example.com` / `ChangeMe_Admin_123`
- Customer: `customer@example.com` / `ChangeMe_Customer_123`

Change these passwords before any shared environment.

## Environment variables

See `.env.example`. Required for a working local store:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL`

Required for payments:

- `STRIPE_SECRET_KEY` (test key)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`

**Use Stripe test/demo keys until the catalog, legal copy, and go-live checklist are finished.** Live secret keys are blocked unless `ALLOW_LIVE_STRIPE=true`. A Dashboard webhook secret will not match localhost — use `stripe listen` for local webhooks.

## Database

```bash
npm run db:up
npx prisma migrate deploy
npm run db:seed
npm run db:studio
```

## Stripe setup

1. Keep the Stripe **test** (sandbox) secret and publishable keys in `.env`.
2. Forward webhooks:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

3. Copy the CLI signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Handle at least: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `payment_intent.payment_failed`, `charge.refunded`.

Checkout flow:

1. Customer reviews cart and shipping on `/checkout`.
2. Server validates inventory, recalculates totals, creates a pending order, reserves stock.
3. Customer pays on Stripe-hosted Checkout.
4. Webhook marks the order paid and decrements inventory.

## Admin

Visit `/admin` as an ADMIN or SUPER_ADMIN user. Ordinary customers are redirected.

## Testing

```bash
npm test
npm run typecheck
npm run lint
npx playwright install chromium
npm run test:e2e
```

## Production deployment

1. Provision PostgreSQL, set `DATABASE_URL`.
2. Run `npx prisma migrate deploy`.
3. Set `AUTH_SECRET`, company env vars, and Stripe **live** keys only after review.
4. Configure the Stripe webhook endpoint on the production domain.
5. Confirm shipping, return, refund, tax, email, and phone values before accepting live orders.
6. Host on a Node-capable platform (Vercel, Fly, container). Enable HTTPS.

Product photography currently lives in `/public/products` and `/public/brand`. Point `ProductImage.url` at object storage when campaign photography is available.

## Troubleshooting

- **Checkout disabled**: `STRIPE_SECRET_KEY` is missing.
- **Webhook 400**: signing secret does not match `stripe listen` or the Dashboard endpoint.
- **Prisma errors**: PostgreSQL is not running (`npm run db:up`) or `DATABASE_URL` is wrong.
- **Cannot access /admin**: sign in as the seeded admin, or promote a user `role` to `ADMIN` in the database.
- **Google login missing**: set both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## Remaining company input

Before accepting live orders, confirm tax setup, Stripe webhook configuration, and any counsel-reviewed policy language required for the business. Stripe Tax is intentionally off until a registration exists.
