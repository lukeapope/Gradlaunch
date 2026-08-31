# GradLaunch

A free, ad-supported job board filtered specifically for **entry-level and
new-grad roles**. Data comes from first-party sources only (Greenhouse's
public board API, Adzuna's aggregator API) — nothing here scrapes Glassdoor
or Indeed, which is both a ToS problem and a legal risk for a site like this.

## Design plan

- **Palette**: deep ink navy (`#132436`) as primary text/hero color,
  graduation gold (`#E4A62F`) as the signature accent, cool off-white
  (`#F6F7F4`) background, muted teal (`#1F5C6E`) for links, green
  (`#2F7C6E`) for "entry level" tags. Chosen to evoke "diploma / launch"
  without leaning on the generic cream+terracotta or dark+neon defaults.
- **Type**: Fraunces (serif, warm but confident) for headlines, Inter for
  body and UI text — two clearly distinct roles, not a single do-everything
  font.
- **Layout**: left-aligned, asymmetric hero (not centered stock-hero); the
  job feed is the main event, styled like a clean list rather than a grid
  of identical SaaS cards.

## Getting started (local dev)

You'll need a Postgres database even for local dev now — the free Supabase
tier works well and takes about 2 minutes to spin up.

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL (Supabase), Adzuna keys, Stripe keys
npx prisma migrate dev --name init
npm run ingest             # pulls the first batch of jobs
npm run dev
```

Visit `http://localhost:3000`.

## Deploying to production

1. Push this repo to GitHub.
2. Create a free Supabase project → copy its Postgres connection string into `DATABASE_URL`.
3. Import the repo into Vercel, add all `.env` variables under Project Settings > Environment Variables, deploy.
4. Run `npx prisma migrate deploy` (pointed at the Supabase `DATABASE_URL`) to create tables in production, then `npm run ingest` once to seed the feed.
5. In the Stripe Dashboard, add a webhook endpoint at `https://yourdomain.com/api/webhooks/stripe`, subscribed to `checkout.session.completed` and `invoice.paid`. Copy the signing secret into Vercel's `STRIPE_WEBHOOK_SECRET` and redeploy.
6. Test the full `/post-a-job` flow yourself with a Stripe test card (`4242 4242 4242 4242`) before sending the link to anyone.

## How ingestion works

`npm run ingest` (see `scripts/ingest.ts`) pulls from two sources:

1. **Greenhouse** (`lib/ingest/greenhouse.ts`) — free, public, per-company
   job board API. Add more company board tokens to
   `GREENHOUSE_BOARD_TOKENS` as you find companies that hire new grads.
2. **Adzuna** (`lib/ingest/adzuna.ts`) — a general aggregator API built
   for third-party job sites like this one. Requires a free API key.

Both sources run through `lib/ingest/entryLevel.ts`, a heuristic filter
that keeps only roles that look genuinely entry-level (title signals like
"junior"/"new grad", or a description that asks for ≤1 year of experience).
Tune that file as you see false positives.

In production, run `npm run ingest` on a daily cron (Vercel Cron, GitHub
Actions, or a simple `node-cron` process).

## Monetization: employer-paid job posting (primary revenue)

This is now the core business model, not an afterthought. Job seekers never
pay or log in; employers pay to post. Free aggregated listings
(Greenhouse/Adzuna) fill out the feed for SEO and traffic, but paid listings
get visual priority.

**Flow**: `/post-a-job` (`app/post-a-job/page.tsx`) → employer fills out the
job form and picks a tier → `POST /api/jobs/create` creates a `Job` row in
`pending_payment` status (not visible in the public feed yet) →
`POST /api/checkout` creates a Stripe Checkout session → on successful
payment, the `checkout.session.completed` webhook
(`app/api/webhooks/stripe/route.ts`) flips the job to `status: "live"`.

**Pricing tiers** (`lib/pricing.ts` — the single source of truth):
- **Standard** — $79, 30 days, plain listing in the feed
- **Featured** — $199, 30 days, pinned above organic listings + highlighted
- **Subscription** — $399/mo, unlimited standard postings for high-volume
  hirers (staffing agencies, big new-grad programs)

**To go live with real payments**:
1. Create a Stripe account, grab API keys from the dashboard
2. For local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
   (gives you a `STRIPE_WEBHOOK_SECRET` for `.env`)
3. In production, add the webhook endpoint in the Stripe Dashboard pointing
   at `https://yourdomain.com/api/webhooks/stripe`, subscribed to
   `checkout.session.completed` and `invoice.paid`
4. The checkout route uses inline `price_data` so you don't need to
   pre-create Stripe Price objects for the one-time tiers — but the
   subscription tier will work more cleanly with a real recurring Price
   created in the Stripe Dashboard; wire that in via `STRIPE_PRICE_SUBSCRIPTION`
   once you have it

**Secondary revenue** (not yet wired up):
- [ ] Google AdSense / Ezoic display ads in the free feed (low priority now)
- [ ] Weekly email digest with a sponsor slot
- [ ] Adzuna/Indeed affiliate click-throughs where available

## Next steps to make this real

1. Deploy: push to GitHub, import into Vercel, swap SQLite → Postgres
   (Supabase's free tier works) by changing `provider` in
   `prisma/schema.prisma` and setting `DATABASE_URL`.
2. Expand `GREENHOUSE_BOARD_TOKENS` — search "site:boards.greenhouse.io"
   plus a target company name to find more tokens.
3. Add a review submission form (`POST /api/reviews`) so users can start
   rating companies — this is your actual moat over Indeed/LinkedIn.
4. Add basic SEO: per-job `<title>`/meta description, sitemap.xml, and
   submit to Google Search Console — organic search is how a job board
   gets free traffic.
