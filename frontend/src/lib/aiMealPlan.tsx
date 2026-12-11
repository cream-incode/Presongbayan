import { api } from "@/lib/api";
import { DIET_OPTIONS } from "@/lib/meals";

interface ServerMeal {
	day: number;
	meal: "lunch" | "dinner";
	name: string;
	description: string;
	steps: string[];
	cost: number;
	ingredients: {
		name: string;
		unit: string;
		unitPrice: number;
		quantity: number;
	}[];
}
interface ServerPlan {
	meals: ServerMeal[];
	total: number;
	budget: number;
	withinBudget: boolean;
}

// CHECK: I haven't seen MealPlanForm, so this reads the likely field names. Adjust to match its values.
export async function fetchAiMealPlan(values: any) {
	const household = Number(values.household ?? values.householdSize ?? 4);
	const days = Number(values.days ?? 3);
	const budget = Number(values.budget);
	const diet =
		DIET_OPTIONS.find((d) => d.value === (values.diet ?? values.preference))
			?.label ?? "";
	const pantry: string[] = Array.isArray(values.pantry)
		? values.pantry
		: String(values.pantry ?? "")
				.split(",")
				.map((s) => s.trim())
				.filter(Boolean);

	const { plan } = await api<{ plan: ServerPlan }>("/meal-plans", {
		method: "POST",
		body: JSON.stringify({
			budget,
			householdSize: household,
			days,
			preferences: diet,
			pantry,
		}),
	});

	// turn the server's meals into the shape the page and MealCard already use
	const toMeal = (m: ServerMeal, index: number) => ({
		id: `d${m.day}-${m.meal}-${index}`,
		name: m.name,
		description: m.description,
		servings: household,
		prep: "",
		tags: [],
		steps: m.steps,
		estimatedCost: m.cost,
		ingredients: m.ingredients.map((i) => ({
			name: i.name,
			qty: i.quantity,
			unit: i.unit,
			unit_price: i.unitPrice,
			buy_unit: i.unit,
		})),
	});

	const dayNumbers = [...new Set(plan.meals.map((m) => m.day))].sort(
		(a, b) => a - b,
	);
	const grouped = dayNumbers.map((day) => ({
		day,
		meals: plan.meals
			.filter((m) => m.day === day)
			.sort((a, b) => (a.meal === b.meal ? 0 : a.meal === "lunch" ? -1 : 1)) // lunch first, then dinner
			.map(toMeal),
	}));

	const total = plan.total;
	return {
		plan: grouped,
		days: dayNumbers.length || days,
		household,
		budget,
		total,
		costPerDay: total / (dayNumbers.length || days),
		costPerPerson: total / (dayNumbers.length || days) / household,
		withinBudget: plan.withinBudget,
		remaining: budget - total,
	};
}
