import { reliabilityOf, reliabilityRank } from "@/lib/reliability";

export const CATEGORY_LABELS = {
  rice: "Rice & grains",
  meat: "Meat",
  poultry: "Poultry",
  seafood: "Fish & seafood",
  vegetables: "Vegetables",
  pantry: "Pantry & condiments",
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** Normalize harmless formatting differences only; never convert units. */
export function normalizeUnit(unit = "") {
  return String(unit).trim().toLowerCase().replace(/\s+/g, " ");
}

/** Records are public unless explicitly rejected; other states remain labeled. */
export function publicPrices(prices = []) {
  return prices.filter((price) => price.status !== "rejected");
}

export function pricesFor(records = [], productId) {
  return records
    .filter((record) => record.product_id === productId)
    .sort((a, b) => {
      const unitOrder = normalizeUnit(a.unit).localeCompare(normalizeUnit(b.unit));
      if (unitOrder !== 0) return unitOrder;

      const aPrice = Number(a.price);
      const bPrice = Number(b.price);
      if (!Number.isFinite(aPrice)) return 1;
      if (!Number.isFinite(bPrice)) return -1;
      return aPrice - bPrice;
    });
}

/** Return records whose explicitly stated units match exactly after normalization. */
export function pricesForUnit(records = [], unit) {
  const target = normalizeUnit(unit);
  if (!target) return [];

  return records.filter((record) => {
    const recordUnit = normalizeUnit(record.unit);
    return recordUnit !== "" && recordUnit === target;
  });
}

/** Group records by their explicit unit. Missing units are not comparable. */
export function priceGroups(records = []) {
  const groups = new Map();

  for (const record of records) {
    const unit = normalizeUnit(record.unit);
    if (!unit) continue;

    if (!groups.has(unit)) {
      groups.set(unit, { unit: record.unit.trim(), records: [] });
    }
    groups.get(unit).records.push(record);
  }

  return [...groups.values()].map((group) => ({
    ...group,
    records: [...group.records].sort((a, b) => Number(a.price) - Number(b.price)),
  }));
}

/**
 * A single lowest price is returned only when all usable records share
 * one explicit unit. Mixed-unit records must be compared by group.
 */
export function cheapest(records = []) {
  const groups = priceGroups(records);
  if (groups.length !== 1) return null;

  const valid = groups[0].records.filter((record) => Number.isFinite(Number(record.price)));
  if (!valid.length) return null;

  return valid.reduce((best, record) =>
    Number(record.price) < Number(best.price) ? record : best,
  );
}

export function priceRange(records = []) {
  const groups = priceGroups(records);
  if (groups.length !== 1) return null;

  const values = groups[0].records
    .map((record) => Number(record.price))
    .filter(Number.isFinite);

  if (!values.length) return null;

  return { min: Math.min(...values), max: Math.max(...values) };
}

export function marketsOf(records = []) {
  return [...new Set(records.map((record) => record.market_name).filter(Boolean))].sort();
}

export function trustScore(records = []) {
  if (!records.length) return null;

  const best = records.reduce(
    (top, record) =>
      reliabilityRank(record.status) < reliabilityRank(top.status) ? record : top,
    records[0],
  );

  return reliabilityOf(best.status);
}

export function productById(products = [], id) {
  return products.find((product) => product.id === id) || null;
}

export function mostRecent(records = []) {
  const dated = records
    .map((record) => ({
      record,
      timestamp: new Date(record.last_updated).getTime(),
    }))
    .filter((entry) => Number.isFinite(entry.timestamp));

  if (!dated.length) return null;

  return dated.reduce((latest, entry) =>
    entry.timestamp > latest.timestamp ? entry : latest,
  ).record;
}

export function unitSuffix(unit = "") {
  return unit.replace(/^per\s+/i, "");
}
