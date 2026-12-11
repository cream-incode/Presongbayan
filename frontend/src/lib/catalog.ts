import { reliabilityOf, reliabilityRank } from "@/lib/reliability";

export const CATEGORY_LABELS = {
  rice: "Rice & grains",
  meat: "Meat",
  poultry: "Poultry",
  seafood: "Fish & seafood",
  vegetables: "Vegetables",
  pantry: "Pantry & condiments",
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

/** Publicly comparable records: rejected submissions are never shown as a price. */
export function publicPrices(prices = []) {
  return prices.filter((p) => p.status !== "rejected");
}

export function pricesFor(records = [], productId) {
  return records
    .filter((record) => record.product_id === productId)
    .sort((a, b) => Number(a.price) - Number(b.price));
}

export function cheapest(records = []) {
  if (!records.length) return null;
  return records.reduce((best, record) => (Number(record.price) < Number(best.price) ? record : best));
}

export function priceRange(records = []) {
  if (!records.length) return null;
  const values = records.map((record) => Number(record.price));
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function marketsOf(records = []) {
  return [...new Set(records.map((record) => record.market_name).filter(Boolean))].sort();
}

export function trustScore(records = []) {
  if (!records.length) return null;
  const best = records.reduce(
    (top, record) => (reliabilityRank(record.status) < reliabilityRank(top.status) ? record : top),
    records[0],
  );
  return reliabilityOf(best.status);
}

export function productById(products = [], id) {
  return products.find((product) => product.id === id) || null;
}

export function mostRecent(records = []) {
  if (!records.length) return null;
  return records.reduce((latest, record) =>
    new Date(record.last_updated) > new Date(latest.last_updated) ? record : latest,
  );
}

export function unitSuffix(unit = "") {
  return unit.replace(/^per\s+/i, "");
}