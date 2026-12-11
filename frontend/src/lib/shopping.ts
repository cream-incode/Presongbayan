import { base44 } from "@/api/base44Client";

/**
 * Adds a product to the signed-in user's shopping list. If the same product from
 * the same price record is already listed, its quantity is increased instead of
 * creating a duplicate row.
 */
export async function addToShoppingList({ userId, product, record, quantity = 1, emoji = product?.emoji ?? "ðŸ›’" }) {
  const existing = await base44.entities.ShoppingItem.filter(
    { product_id: product.id, price_record_id: record?.id ?? "" },
    { limit: 10 },
  );
  const mine = (existing.items ?? []).find((item) => !userId || item.created_by_id === userId);

  if (mine) {
    return base44.entities.ShoppingItem.update(mine.id, {
      quantity: Number(mine.quantity || 0) + Number(quantity),
    });
  }

  return base44.entities.ShoppingItem.create({
    product_id: product.id,
    product_name: product.name,
    emoji: emoji ?? product.emoji ?? "🛒",
    category: product.category,
    unit_price: Number(record.price),
    unit: record.unit || product.unit,
    quantity: Number(quantity),
    vendor_name: record.vendor_name,
    market_name: record.market_name,
    price_record_id: record.id,
    reliability: record.status,
  });
}

export function lineTotal(item) {
  return Number(item.quantity || 0) * Number(item.unit_price || 0);
}

export function basketTotal(items = []) {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function groupByMarket(items = []) {
  const map = new Map();
  items.forEach((item) => {
    const key = item.market_name || "Unassigned market";
    const current = map.get(key) || { market: key, items: [], total: 0 };
    current.items.push(item);
    current.total += lineTotal(item);
    map.set(key, current);
  });
  return [...map.values()].sort((a, b) => b.total - a.total);
}