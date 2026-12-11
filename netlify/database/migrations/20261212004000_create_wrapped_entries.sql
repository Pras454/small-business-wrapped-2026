-- Small Business Wrapped 2026: anonymous community ledger.
-- No names, emails, products or contact details are ever stored.
CREATE TABLE IF NOT EXISTS wrapped_entries (
  id          BIGSERIAL PRIMARY KEY,
  category    TEXT NOT NULL CHECK (category IN ('food','retail','craft','services','beauty','online','other')),
  orders      INTEGER NOT NULL CHECK (orders BETWEEN 1 AND 1000000),
  customers   INTEGER CHECK (customers IS NULL OR customers BETWEEN 1 AND 1000000),
  repeat_rate INTEGER NOT NULL CHECK (repeat_rate BETWEEN 0 AND 100),
  rating      NUMERIC(2,1) NOT NULL CHECK (rating BETWEEN 1 AND 5),
  best_month  INTEGER NOT NULL CHECK (best_month BETWEEN 1 AND 12),
  is_seed     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wrapped_entries_category_orders_idx
  ON wrapped_entries (category, orders);

-- Seed: 240 plausible anonymous small-business years so percentiles are
-- meaningful from the first visitor. Deterministic formulas (no randomness),
-- log-ish order distribution: median ~300 orders, long tail to ~3,000.
INSERT INTO wrapped_entries (category, orders, customers, repeat_rate, rating, best_month, is_seed)
SELECT
  (ARRAY['food','food','retail','craft','services','beauty','online','other'])[1 + (i % 8)],
  GREATEST(8, FLOOR(30 * POWER(1.018, (i * 53) % 260)))::int,
  GREATEST(5, FLOOR(30 * POWER(1.018, (i * 53) % 260) * (0.55 + ((i * 17) % 40) / 100.0)))::int,
  12 + ((i * 29) % 68),
  ROUND((3.8 + ((i * 13) % 12) / 10.0)::numeric, 1),
  CASE WHEN i % 5 = 0 THEN 12 WHEN i % 7 = 0 THEN 11 ELSE 1 + ((i * 7) % 12) END,
  true
FROM generate_series(1, 240) AS i;
