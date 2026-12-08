import { useQuery } from "@tanstack/react-query";
import { fetchPublicPrices, toProducts, fetchMyRecords } from "@/lib/priceApi"; // our server's prices, already turned into the PriceRecord shape your components use.
import { shoppingApi } from "@/api/shoppingApi";
// the product list is now built from the approved prices, because our server has no separate product table. one entry per product name.
export const productsQuery = {
	queryKey: ["products"] as const, // same key as before, so any page that prefetches or invalidates it keeps working.
	queryFn: async () => toProducts(await fetchPublicPrices()), // gets the prices from /api/catalog/products and groups them into products.
};

// every approved price from our server. the key and the export name are the same as before, so route loaders and invalidateQueries calls don't need changes.
export const pricesQuery = {
	queryKey: ["prices"] as const, // pages call invalidateQueries({ queryKey: ["prices"] }) after changes, and this still matches.
	queryFn: fetchPublicPrices, // replaces the Base44 PriceRecord.list call.
};

// TODO (vendor pages): the vendor's own submissions still come from Base44. they move to GET /api/price-updates/mine when we connect the vendor pages.
export const myPricesQuery = (userId: string | number | undefined) => ({
	queryKey: ["prices", "mine", userId] as const,
	queryFn: fetchMyRecords,
});

export type ShoppingListItem = {
	id: string;
	product_id?: string;
	product_name?: string;
	emoji?: string;
	category?: string;
	unit_price?: number | string | null;
	unit?: string;
	quantity?: number | string | null;
	vendor_name?: string;
	market_name?: string;
	price_record_id?: string;
	reliability?: string;
	created_date?: string;
	created_by_id?: string;
};

// shopping lists have no backend yet, so this stays on Base44 for now.
export const myShoppingQuery = (userId?: string | number) => ({
	queryKey: ["shopping", userId] as const,
	queryFn: async (): Promise<ShoppingListItem[]> => {
		const items = await shoppingApi.list();
		return items.reverse(); // server sends newest first, this shows oldest first as before
	},
	enabled: !!userId,
});

export function useProducts() {
	return useQuery(productsQuery);
}

export function usePrices() {
	return useQuery(pricesQuery);
}
