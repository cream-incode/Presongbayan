import { Request, Response } from "express";
import { MealPlanService } from "../services/mealPlan.service";
import { sendError } from "../utils/requestHelpers";

export function createMealPlanController(service: MealPlanService) {
	return {
		async create(req: Request, res: Response) {
			try {
				const { budget, householdSize, days, preferences, pantry } = req.body;

				// basic checks, so bad input never reaches the AI
				if (!(Number(budget) > 0))
					return res
						.status(400)
						.json({ message: "Enter a budget greater than zero." });
				if (!(Number(householdSize) >= 1))
					return res
						.status(400)
						.json({ message: "Household size must be at least 1." });
				if (!(Number(days) >= 1 && Number(days) <= 14))
					return res
						.status(400)
						.json({ message: "Plan between 1 and 14 days." });

				const plan = await service.create({
					budget: Number(budget),
					householdSize: Number(householdSize),
					days: Number(days),
					preferences: String(preferences ?? "").slice(0, 300),
					pantry: Array.isArray(pantry) ? pantry.map(String).slice(0, 30) : [],
				});
				res.json({ plan });
			} catch (error) {
					console.error("Meal plan failed:", error);
				sendError(res, error, "Could not create a meal plan.");
			}
		},
	};
}
