import { CATEGORY_LABELS } from "@/lib/catalog";
import { periodLabel } from "@/lib/trends";

/** Average price per period across every product in a city → one line per city. */
export function citySeries(history = []) {
  const cities = [...new Set(history.map((row) => row.city).filter(Boolean))].sort();
  const periods = [...new Set(history.map((row) => row.period).filter(Boolean))].sort();

  const data = periods.map((period) => {
    const point = { period, label: periodLabel(period) };
    cities.forEach((city) => {
      const rows = history.filter((row) => row.city === city && row.period === period);
      if (rows.length) {
        const sum = rows.reduce((total, row) => total + Number(row.avg_price || 0), 0);
        point[city] = Math.round((sum / rows.length) * 100) / 100;
      }
    });
    return point;
  });

  return { cities, data };
}

/** Month-over-month movement per category, measured from the category's own average. */
export function categoryMovement(history = []) {
  const groups = new Map();
  history.forEach((row) => {
    const key = row.category || "other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });

  return [...groups.entries()]
    .map(([category, rows]) => {
      const periods = [...new Set(rows.map((row) => row.period))].sort();
      const averages = periods.map((period) => {
        const bucket = rows.filter((row) => row.period === period);
        return bucket.reduce((sum, row) => sum + Number(row.avg_price || 0), 0) / bucket.length;
      });
      const first = averages[0] || 0;
      const last = averages[averages.length - 1] || 0;
      const spread = Math.min(...averages) ? ((Math.max(...averages) - Math.min(...averages)) / Math.min(...averages)) * 100 : 0;
      return {
        category,
        label: CATEGORY_LABELS[category] ?? category,
        products: new Set(rows.map((row) => row.product_id)).size,
        first: Math.round(first * 100) / 100,
        last: Math.round(last * 100) / 100,
        change: first ? ((last - first) / first) * 100 : 0,
        spread,
      };
    })
    .sort((a, b) => b.change - a.change);
}

/** Cheapest month per product across the whole history set. */
export function bestMonths(history = [], products = []) {
  const byProduct = new Map();
  history.forEach((row) => {
    if (!byProduct.has(row.product_id)) byProduct.set(row.product_id, []);
    byProduct.get(row.product_id).push(row);
  });

  return [...byProduct.entries()]
    .map(([productId, rows]) => {
      const product = products.find((item) => item.id === productId);
      const periods = [...new Set(rows.map((row) => row.period))].sort();
      const averages = periods.map((period) => {
        const bucket = rows.filter((row) => row.period === period);
        return {
          period,
          avg: bucket.reduce((sum, row) => sum + Number(row.avg_price || 0), 0) / bucket.length,
        };
      });
      const low = averages.reduce((best, row) => (row.avg < best.avg ? row : best), averages[0]);
      const high = averages.reduce((best, row) => (row.avg > best.avg ? row : best), averages[0]);
      return {
        productId,
        name: product?.name ?? rows[0].product_name,
        emoji: product?.emoji ?? "",
        unit: product?.unit ?? rows[0].unit,
        low,
        high,
        savings: high.avg ? ((high.avg - low.avg) / high.avg) * 100 : 0,
      };
    })
    .sort((a, b) => b.savings - a.savings);
}