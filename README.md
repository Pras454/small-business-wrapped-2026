# Small Business Wrapped 2026 🧾

**Your whole year, on one receipt.**

A year-in-review for independent shops, cafés, makers and solo sellers. Enter the
numbers you already know by heart — orders, customers, repeat rate, rating, best
month, best seller — and the app prints your 2026 as a shareable thermal-receipt
keepsake with an archetype ("The Neighborhood Anchor", "The December Dynamo"…),
a downloadable PNG, and a share caption.

Built for **Netlify Unwrapped, Track 2 — Year in Review** (Dec 8–14, 2026).

## How Netlify Database powers the core feature

The receipt alone would just be a poster. The heart of the app is the
**community ledger** in **Netlify Database** (managed Postgres):

- `netlify/database/migrations/20261212004000_create_wrapped_entries.sql`
  creates `wrapped_entries` and seeds 240 plausible anonymous small-business
  years (deterministic, log-ish order distribution, median ≈ 297 orders) so
  percentiles are meaningful from the first visitor.
- `GET /api/stats` (`netlify/functions/stats.js`) computes live hero stats in
  SQL: total shops, median orders (`percentile_cont`), average repeat rate,
  most common best month.
- `POST /api/wrapped` (`netlify/functions/wrapped.js`) optionally inserts the
  visitor's six anonymous numbers, then computes orders percentile, category
  percentile and loyalty percentile in a single SQL query over the whole
  ledger. Every new shop makes the next receipt smarter.
- `@netlify/database` in `package.json` triggers automatic provisioning on
  deploy; `getDatabase()` needs no connection-string configuration.

## Privacy

No account, no email, no payment. Business name, best seller and proud moment
never leave the browser — they only appear on the on-screen/downloaded receipt.
Only six anonymous numbers (category, orders, customers, repeat %, rating, best
month) can join the ledger, and only with the visitor's explicit tick. Untick
it and the receipt still compares against the ledger without storing anything.

## Run / deploy

```bash
npm install
npx netlify dev        # local dev with a local database branch
npx netlify deploy --prod   # production (requires a credit-based team plan;
                            # the free credit-based plan is enough)
```

Static front end in `public/` (no build step), functions in
`netlify/functions/`, publish dir + headers in `netlify.toml`.

## Tech

Vanilla HTML/CSS/JS, canvas-generated PNG receipt, Web Share API with
clipboard fallback, Netlify Functions + Netlify Database. Mobile-first,
no login for visitors, free to use.
