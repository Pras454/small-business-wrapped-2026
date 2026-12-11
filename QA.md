# QA — 12 Dec 2026 (local, pre-deploy)

- `npm install` OK: `@netlify/database` 2.0.4 installed; exports verified
  (`getDatabase`, `getConnectionString`, `MissingDatabaseConnectionError`).
- `npm run check` OK: `node --check` passes for `public/app.js`,
  `netlify/functions/stats.js`, `netlify/functions/wrapped.js`.
- Static serve test (`python3 -m http.server`): `/`, `/styles.css`, `/app.js`
  all HTTP 200.
- Seed distribution simulated in Python with the same formulas as the SQL
  migration: n=240, min 30, median 296.5, p90 1,881, max 3,046 orders;
  850 orders → 72.9th percentile, 1,284 → 80.8th. Plausible small-business range.
- Mobile overflow: no fixed widths >1180px container; grid collapses to one
  column ≤820px, form grids to one column ≤480px, `box-sizing:border-box`
  everywhere, receipt max-width 430px. No headless Chromium on this VM, so no
  screenshot was taken — visual check still needed on the live URL / phone.
- Graceful degradation: if `/api/stats` or `/api/wrapped` is unreachable the UI
  says "preview mode" and hides percentiles instead of faking numbers.
- NOT yet verified (needs deploy): Netlify Database provisioning, migration +
  seed application, live percentile SQL, production URL. Netlify CLI could not
  be fetched on this VM within 240s (`npx netlify-cli` timed out) and there is
  no local Netlify auth (`~/.config/netlify` absent, no NETLIFY_* env vars).
