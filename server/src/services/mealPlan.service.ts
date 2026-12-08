import { IMealPlanAi, MealPlanRequest } from "../types/mealPlan.types";

interface CatalogItem {
	id: number;
	name: string;
	unit: string;
	price: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export class MealPlanService {
	constructor(
		private ai: IMealPlanAi,
		private loadCatalog: () => Promise<CatalogItem[]>,
	) {}

	async create(req: MealPlanRequest) {
		const catalog = await this.loadCatalog();
		if (catalog.length === 0)
			throw new Error(
				"No approved products yet, so there is nothing to plan with.",
			);
		const byId = new Map(catalog.map((c) => [c.id, c]));

		const prompt = `You are a Filipino household meal planner.
Plan ${req.days} day(s) for ${req.householdSize} people. Each day has exactly one lunch and one dinner.
Total budget for the whole plan: PHP ${req.budget}.
Food preference: ${req.preferences || "none"}.
Already at home (free, do NOT put these in "ingredients"; mention them in the steps instead): ${req.pantry.join(", ") || "none"}.

RULES:
- Use ONLY products from the list below. Never invent a product or a price.
- "quantity" is the TOTAL amount for ${req.householdSize} people, in the product's own unit.
- Use realistic portions, stay under the budget, and do not repeat the same dish more than twice.
- Give each meal a one-sentence description and 3 to 4 short cooking steps.
- Reply with JSON only, in this shape:
{"meals":[{"day":1,"meal":"lunch","name":"Adobong manok","description":"...","steps":["..."],"ingredients":[{"productId":1,"quantity":0.5}]}]}

PRODUCTS (id | name | unit | price):
${catalog.map((c) => `${c.id} | ${c.name} | ${c.unit} | ${c.price}`).join("\n")}`;

		const plan = await this.ai.generate(prompt);

		let total = 0;
		const meals = (plan.meals ?? []).map((m) => {
			const ingredients = (m.ingredients ?? [])
				.filter((i) => byId.has(Number(i.productId)) && Number(i.quantity) > 0) // drops anything the AI made up
				.map((i) => {
					const p = byId.get(Number(i.productId))!;
					const quantity = Number(i.quantity);
					const cost = round(p.price * quantity);
					total += cost;
					return {
						productId: p.id,
						name: p.name,
						unit: p.unit,
						unitPrice: p.price,
						quantity,
						cost,
					};
				});
			return {
				day: Number(m.day),
				meal: m.meal === "dinner" ? "dinner" : "lunch",
				name: String(m.name ?? "Meal"),
				description: String(m.description ?? ""),
				steps: Array.isArray(m.steps) ? m.steps.map(String) : [],
				ingredients,
				cost: round(ingredients.reduce((s, i) => s + i.cost, 0)),
			};
		});

		total = round(total);
		return {
			meals,
			total,
			budget: req.budget,
			withinBudget: total <= req.budget,
		};
	}
}
