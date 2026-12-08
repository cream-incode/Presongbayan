import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { MySqlShoppingItemRepository } from "../repositories/shoppingItem.repository";
import { createShoppingItemController } from "../controllers/shoppingItem.controller";

const router = Router();
const controller = createShoppingItemController(
	new MySqlShoppingItemRepository(),
);

router.use(requireAuth("customer"));
router.get("/", controller.list);
router.post("/", controller.create);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;
