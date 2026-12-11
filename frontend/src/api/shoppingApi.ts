import { api } from "@/lib/api";
import type { ShoppingListItem } from "@/hooks/useCatalog";

export const shoppingApi = {
	list: () => api<ShoppingListItem[]>("/shopping-items"),

	filter: async (query: Record<string, unknown> = {}) => {
		const items = await api<ShoppingListItem[]>("/shopping-items");
		return items.filter((item) =>
			Object.entries(query).every(
				([key, value]) =>
					String(item[key as keyof ShoppingListItem]) === String(value),
			),
		);
	},

	create: async (data: object): Promise<void> => {
		await api("/shopping-items", {
			method: "POST",
			body: JSON.stringify(data),
		});
	},

	update: async (id: string, data: object): Promise<void> => {
		await api(`/shopping-items/${id}`, {
			method: "PATCH",
			body: JSON.stringify(data),
		});
	},

	delete: async (id: string): Promise<void> => {
		await api(`/shopping-items/${id}`, { method: "DELETE" });
	},
};
