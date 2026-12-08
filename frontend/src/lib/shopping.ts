import { shoppingApi } from "@/api/shoppingApi";

async function saveItem(item: any): Promise<void> {
	const [existing] = await shoppingApi.filter({
		product_id: item.product_id,
		price_record_id: item.price_record_id,
		unit: item.unit,
	});
	if (existing) {
		await shoppingApi.update(existing.id, {
			quantity: Number(existing.quantity || 0) + item.quantity,
		});
	} else {
		await shoppingApi.create(item);
	}
}

export async function addToShoppingList({
	product,
	record,
	quantity = 1,
	emoji,
}: any) {
	await saveItem({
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

export async function addMealToList(meal: any) {
	for (const ingredient of meal.ingredients) {
		await saveItem({
			product_id: `meal:${ingredient.name.toLowerCase()}`,
			product_name: ingredient.name,
			emoji: "🛒",
			category: "Meal ingredient",
			unit_price: Number(ingredient.unit_price),
			unit: ingredient.unit,
			quantity: Number(ingredient.qty),
			vendor_name: "Sample price",
			market_name: "Meal planner",
			price_record_id: "",
			reliability: "unverified",
		});
	}
}

export function lineTotal(item: any) {
	return Number(item.quantity || 0) * Number(item.unit_price || 0);
}

export function basketTotal(items: any[] = []) {
	return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function groupByMarket(items: any[] = []) {
	const map = new Map<
		string,
		{ market: string; items: any[]; total: number }
	>();
	items.forEach((item) => {
		const key = item.market_name || "Unassigned market";
		const current = map.get(key) || { market: key, items: [], total: 0 };
		current.items.push(item);
		current.total += lineTotal(item);
		map.set(key, current);
	});
	return [...map.values()].sort((a, b) => b.total - a.total);
}
