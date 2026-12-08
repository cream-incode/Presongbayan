import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client"; // still needed below for the vendor's own records and the shopping list, which aren't on our server yet.
import { fetchPublicPrices, toProducts, fetchMyRecords } from "@/lib/priceApi"; // our server's prices, already turned into the PriceRecord shape your components use.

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
export const myShoppingQuery = (userId?: string | number) => ({ // the ? lets undefined through for logged-out users, and number covers your INT ids. this is what the error was complaining about.
	queryKey: ["shopping", userId] as const, // react-query only uses this as a cache label, so a number or undefined is fine here. the as const keeps the array typed as exact values.
	queryFn: async (): Promise<ShoppingListItem[]> => { // the fetch function that runs when the query fires. the Promise type says it returns a list of shopping items.
		const page = await base44.entities.ShoppingItem.filter( // asks base44 for the shopping rows. await waits for the result before moving on.
			{ created_by_id: String(userId) }, // String() turns the number into text so the filter gets the type it wants. if userId is undefined this becomes "undefined", but the query never runs then because of enabled below.
			{ sort: "created_date", limit: 150 }, // sorts oldest first and caps it at 150 rows. same as what you had before.
		);

		return page.items.map((item) => { // loops through every row so we can check each one. map gives back a new array of the cleaned rows.
			const record = item as unknown as ShoppingListItem; // tells TypeScript to treat the raw row as our type. the double cast is needed because base44 returns a generic shape.
			const id = record.id; // pulls the id out so we can check it on its own line.

			if (typeof id !== "string" || id.length === 0) { // makes sure the id is a real non-empty string. base44 record ids are strings, so this one stays as is.
				throw new Error("Shopping item is missing its record ID."); // stops the whole query with a clear message if a row is broken. react-query will then show the error state.
			}

			return { ...record, id }; // returns the row with the id that's now guaranteed to be a string. the spread copies every other field over.
		});
	},
  enabled: !!userId, // only runs the query when userId is a real value. the !! turns undefined into false and any string or number into true.
});

export function useProducts() {
	return useQuery(productsQuery);
}

export function usePrices() {
	return useQuery(pricesQuery);
}
