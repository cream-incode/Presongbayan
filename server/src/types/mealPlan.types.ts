export interface MealPlanRequest {
	budget: number;
	householdSize: number;
	days: number;
	preferences: string;
	pantry: string[];
}

export interface PlanIngredient {
	productId: number;
	quantity: number;
}

export interface PlannedMeal {
	day: number;
	meal: "lunch" | "dinner";
	name: string;
	description?: string;
	steps?: string[];
	ingredients: PlanIngredient[];
}

export interface AiMealPlan {
	meals: PlannedMeal[];
}

export interface IMealPlanAi {
	generate(prompt: string): Promise<AiMealPlan>;
}
