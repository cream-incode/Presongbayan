import { Request, Response } from "express";
import { MySqlShoppingItemRepository } from "../repositories/shoppingItem.repository";
import { sendError } from "../utils/requestHelpers";

const userId = (req: Request): number => (req as any).user.id;

export function createShoppingItemController(
	repo: MySqlShoppingItemRepository,
) {
	return {
		async list(req: Request, res: Response) {
			try {
				res.json(await repo.list(userId(req)));
			} catch (error) {
				sendError(res, error, "Could not load your shopping list.");
			}
		},

		async create(req: Request, res: Response) {
			try {
				const { product_name, quantity } = req.body;
				if (!product_name || !(Number(quantity) > 0))
					return res.status(400).json({ message: "Invalid item." });
				res.status(201).json(await repo.create(userId(req), req.body));
			} catch (error) {
				sendError(res, error, "Could not add the item.");
			}
		},

		async update(req: Request, res: Response) {
			try {
				const item = await repo.update(
					userId(req),
					String(req.params.id),
					req.body,
				);
				if (!item) return res.status(404).json({ message: "Item not found." });
				res.json(item);
			} catch (error) {
				sendError(res, error, "Could not update the item.");
			}
		},

		async remove(req: Request, res: Response) {
			try {
				await repo.remove(userId(req), String(req.params.id));
				res.json({ success: true });
			} catch (error) {
				sendError(res, error, "Could not remove the item.");
			}
		},
	};
}
