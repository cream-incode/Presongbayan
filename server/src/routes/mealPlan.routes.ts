import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { MySqlCatalogRepository } from "../repositories/catalog.repository";
import { ProductCatalogService } from "../services/catalog.service";
import { GroqMealPlanAi } from "../services/groqMealPlan.ai";
import { MealPlanService } from "../services/mealPlan.service";
import { createMealPlanController } from "../controllers/mealPlan.controller";

const router = Router();

const catalog = new ProductCatalogService(new MySqlCatalogRepository());

// CHECK: I haven't seen the shape catalog.service returns. If these field names differ, adjust the map.
const loadCatalog = async () => {
	const products: any[] = await catalog.list({});
	const cheapest = new Map<string, any>();
	for (const p of products) {
		const key = String(p.name).toLowerCase();
		if (!cheapest.has(key) || p.price < cheapest.get(key).price)
			cheapest.set(key, p); // one entry per product name
	}
	return [...cheapest.values()].map((p) => ({
		id: p.id,
		name: p.name,
		unit: p.unit,
		price: Number(p.price),
	}));
};

const controller = createMealPlanController(
	new MealPlanService(new GroqMealPlanAi(), loadCatalog),
);

router.post("/", requireAuth("customer"), controller.create); // if requireAuth only accepts vendor/admin, remove it for testing

export default router;
