const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-08" → "Aug 2026" */
export function periodLabel(period) {
  const [year, month] = String(period || "").split("-");
  const index = Number(month) - 1;
  if (!year || Number.isNaN(index) || !MONTHS[index]) return period || "—";
  return `${MONTHS[index]} ${year}`;
}

export function sortPeriods(periods = []) {
  return [...periods].sort();
}

/** Rows of PriceHistory for one product, optionally scoped to a city, oldest first. */
export function seriesFor(history = [], productId, city) {
  const rows = history
    .filter((row) => row.product_id === productId && (!city || city === "all" || row.city === city))
    .sort((a, b) => String(a.period).localeCompare(String(b.period)));

  const byPeriod = new Map();
  rows.forEach((row) => {
    const bucket = byPeriod.get(row.period) ?? [];
    bucket.push(row);
    byPeriod.set(row.period, bucket);
  });

  return [...byPeriod.entries()]
    .sort(([a], [b]) => String(a).localeCompare(String(b)))
    .map(([period, bucket]) => {
      const avg = bucket.reduce((sum, row) => sum + Number(row.avg_price || 0), 0) / bucket.length;
      return {
        period,
        label: periodLabel(period),
        avg: Math.round(avg * 100) / 100,
        min: Math.min(...bucket.map((row) => Number(row.min_price || row.avg_price || 0))),
        max: Math.max(...bucket.map((row) => Number(row.max_price || row.avg_price || 0))),
      };
    });
}

export function changePct(series = []) {
  if (series.length < 2) return 0;
  const first = series[0].avg;
  const last = series[series.length - 1].avg;
  if (!first) return 0;
  return ((last - first) / first) * 100;
}

export function changeSinceLast(series = []) {
  if (series.length < 2) return 0;
  const previous = series[series.length - 2].avg;
  const last = series[series.length - 1].avg;
  if (!previous) return 0;
  return ((last - previous) / previous) * 100;
}

/** The month with the lowest average — the "best time to buy" hint. */
export function bestPeriod(series = []) {
  if (!series.length) return null;
  return series.reduce((best, row) => (row.avg < best.avg ? row : best));
}

export function spreadPct(series = []) {
  if (!series.length) return 0;
  const min = Math.min(...series.map((row) => row.avg));
  const max = Math.max(...series.map((row) => row.avg));
  if (!min) return 0;
  return ((max - min) / min) * 100;
}

/** Products that actually have history rows, in catalog order. */
export function trackedProducts(products = [], history = []) {
  const ids = new Set(history.map((row) => row.product_id));
  return products.filter((product) => ids.has(product.id));
}

export function percent(value) {
  const rounded = Math.round(Number(value || 0) * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}