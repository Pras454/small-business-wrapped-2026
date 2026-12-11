import { getDatabase } from "@netlify/database";

const CATEGORIES = new Set(["food", "retail", "craft", "services", "beauty", "online", "other"]);
const clampInt = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null;
};

// Core feature: anonymous entries live in Netlify Database; percentiles,
// category rank and loyalty rank are computed in SQL over the whole ledger.
export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }

  const category = CATEGORIES.has(body.category) ? body.category : "other";
  const orders = clampInt(body.orders, 1, 1_000_000);
  const customers = body.customers == null ? null : clampInt(body.customers, 1, 1_000_000);
  const repeatRate = clampInt(body.repeatRate, 0, 100);
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 0));
  const bestMonth = clampInt(body.bestMonth, 1, 12);
  if (!orders || repeatRate === null || !rating || !bestMonth) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    const db = getDatabase();
    let joined = false;
    if (body.join === true) {
      await db.sql`
        INSERT INTO wrapped_entries (category, orders, customers, repeat_rate, rating, best_month, is_seed)
        VALUES (${category}, ${orders}, ${customers}, ${repeatRate}, ${rating}, ${bestMonth}, false)`;
      joined = true;
    }
    const [row] = await db.sql`
      SELECT
        COUNT(*)::int AS total_shops,
        (100.0 * COUNT(*) FILTER (WHERE orders <= ${orders}) / NULLIF(COUNT(*), 0)) AS orders_pct,
        (100.0 * COUNT(*) FILTER (WHERE repeat_rate <= ${repeatRate}) / NULLIF(COUNT(*), 0)) AS repeat_pct,
        COALESCE((SELECT 100.0 * COUNT(*) FILTER (WHERE orders <= ${orders}) / NULLIF(COUNT(*), 0)
                  FROM wrapped_entries WHERE category = ${category}), 50) AS category_pct,
        COALESCE((SELECT COUNT(*)::int FROM wrapped_entries WHERE category = ${category}), 0) AS category_shops,
        COALESCE(percentile_cont(0.5) WITHIN GROUP (ORDER BY orders), 0) AS median_orders
      FROM wrapped_entries`;
    return Response.json({
      joined,
      totalShops: row.total_shops,
      ordersPercentile: Number(row.orders_pct ?? 50),
      repeatPercentile: Number(row.repeat_pct ?? 50),
      categoryPercentile: Number(row.category_pct ?? 50),
      categoryShops: row.category_shops,
      medianOrders: Number(row.median_orders),
      source: "netlify-database",
    });
  } catch (err) {
    return Response.json({ error: "ledger_unavailable" }, { status: 503 });
  }
};
export const config = { path: "/api/wrapped" };
