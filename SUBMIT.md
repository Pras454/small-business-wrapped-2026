# Netlify Unwrapped — submission pack (Track 2)

Submit at https://www.netlify.com/unwrapped/submit/ before
**Mon Dec 14, 2026 11:59pm PT = Tue Dec 15, 2026 14:59 WIB**.
Do NOT publish new production deploys after the deadline until winners are
announced (Dec 18). Keep the site live and free through Dec 31, 2026.

## Fields (from the official submit form, verified 12 Dec 2026)

- **Name:** Bagus Prasetyo
- **Email:** (the email on the Netlify account used to submit — fill from the logged-in account)
- **Teammate name / email:** (leave blank — solo entry)
- **App name:** Small Business Wrapped 2026
- **Describe your app in one line:** Your small business year, printed on one shareable receipt — with anonymous percentiles against other independent shops, powered by Netlify Database.
- **Theme:** Year in review (Track 2)
- **Netlify primitive used:** Netlify Database
- **Live site URL:** <PLACEHOLDER — fill after production deploy is verified>
- **Test username / password:** (leave blank — no login needed)
- **Code repo URL:** (optional — add if the repo is pushed public)
- **Netlify team:** <PLACEHOLDER — team slug from app.netlify.com/teams/your-team; team must be on a credit-based plan, free credit-based is fine>
- **How does your app use the primitive?** (text below; attach a screenshot of the receipt with percentiles + the live ledger stats)
- **Eligibility checkbox:** tick (18+, Indonesia is not an excluded country, solo, one Netlify account)

## "How does your app use the primitive?" — paste-ready

Netlify Database is the core of the app, not an add-on. Every visitor's six
anonymous numbers (category, orders, customers, repeat %, rating, best month)
can join a community ledger table in Netlify Database (managed Postgres,
provisioned automatically because @netlify/database is in package.json; schema
and a 240-row anonymous seed ship as a migration in
netlify/database/migrations/). A Netlify Function inserts the entry and computes
orders, category and loyalty percentiles in SQL over the whole ledger, and the
live hero stats (shops in the ledger, median orders, average repeat rate, most
common best month) are computed from the same table on every page load. Without
the database there are no percentiles and no live stats — the receipt would just
be a poster. Business names and products never leave the browser, so the ledger
stays fully anonymous.

## Pre-submit checklist for parent/Bagus

1. Log in to Netlify in the Muse browser (saved login) → confirm the team is
   on a **credit-based plan**. If legacy: switch team to credit-based (Billing
   FAQ) — note switching is permanent — or create/use a credit-based team.
2. Deploy this folder to production (drag-and-drop of a zip will NOT run
   functions/database migrations correctly with node_modules excluded — prefer
   CLI `netlify deploy --prod` after `netlify login`, or connect a Git repo).
   Wait for the deploy + database provisioning + migration to finish.
3. Open the live URL: hero stats must show real numbers (≈240 shops), run the
   sample, confirm percentiles appear on the receipt and shop count increments.
4. Screenshot the receipt with percentiles for the submit form.
5. Fill the form with the fields above, tick eligibility, submit. Screenshot
   the confirmation.
