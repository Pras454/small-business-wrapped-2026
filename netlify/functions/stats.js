import { getDatabase } from "@netlify/database";

// Live community-ledger stats, computed in SQL from Netlify Database.
export default async () => {
  try {
    const db = getDatabase();
    const [row] = await db.sql`
      SELECT
        COUNT(*)::int AS total_shops,
        COALESCE(percentile_cont(0.5) WITHIN GROUP (ORDER BY orders), 0) AS median_orders,
        COALESCE(AVG(repeat_rate), 0) AS avg_repeat,
        COALESCE((SELECT best_month FROM wrapped_entries
                  GROUP BY best_month ORDER BY COUNT(*) DESC, best_month LIMIT 1), 12) AS top_month
      FROM wrapped_entries`;
    return Response.json({
      totalShops: row.total_shops,
      medianOrders: Number(row.median_orders),
      avgRepeat: Number(row.avg_repeat),
      topMonth: row.top_month,
      source: "netlify-database",
    }, { headers: { "cache-control": "public, max-age=30" } });
  } catch (err) {
    return Response.json({ error: "ledger_unavailable" }, { status: 503 });
  }
};
export const config = { path: "/api/stats" };
