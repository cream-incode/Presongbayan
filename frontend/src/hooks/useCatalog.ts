import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export const productsQuery = {
  queryKey: ["products"] as const,
  queryFn: async () => {
    const page = await base44.entities.Product.list({ sort: "sort_order", limit: 100 });
    return page.items;
  },
};

export const pricesQuery = {
  queryKey: ["prices"] as const,
  queryFn: async () => {
    const page = await base44.entities.PriceRecord.list({ sort: "-last_updated", limit: 300 });
    return page.items;
  },
};

export const myPricesQuery = (userId: string) => ({
  queryKey: ["prices", "mine", userId] as const,
  queryFn: async () => {
    const page = await base44.entities.PriceRecord.filter(
      { created_by_id: userId },
      { sort: "-created_date", limit: 200 },
    );
    return page.items;
  },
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

export const myShoppingQuery = (userId: string) => ({
  queryKey: ["shopping", userId] as const,
  queryFn: async (): Promise<ShoppingListItem[]> => {
    const page = await base44.entities.ShoppingItem.filter(
      { created_by_id: userId },
      { sort: "created_date", limit: 150 },
    );

    return page.items.map((item) => {
      const record = item as unknown as ShoppingListItem;
      const id = record.id;

      if (typeof id !== "string" || id.length === 0) {
        throw new Error("Shopping item is missing its record ID.");
      }

      return { ...record, id };
    });
  },
});

export function useProducts() {
  return useQuery(productsQuery);
}

export function usePrices() {
  return useQuery(pricesQuery);
}
