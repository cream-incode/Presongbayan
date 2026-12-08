import { MEALS, costForHousehold } from "@/lib/meals";

function round2(value) {
  return Math.round(value * 100) / 100;
}

function planTotal(plan) {
  return plan.reduce(
    (sum, day) => sum + day.meals.reduce((daySum, meal) => daySum + meal.estimatedCost, 0),
    0,
  );
}

/**
 * Rule-based planner (prototype). Chooses meals from the local meal library,
 * filters by diet, prefers meals the household already has ingredients for,
 * then trims the most expensive meals until the plan fits the budget.
 */
export function generateMealPlan({ budget = 1000, household = 4, days = 3, diet = "any", ingredients = "" }) {
  const budgetValue = Math.max(50, Number(budget) || 0);
  const size = Math.min(12, Math.max(1, Number(household) || 4));
  const dayCount = Math.min(14, Math.max(1, Number(days) || 3));

  let pool = MEALS.filter((meal) => {
    if (diet === "any") return true;
    if (diet === "vegetarian") return meal.tags.includes("vegetarian");
    if (diet === "pork-free") return meal.tags.includes("pork-free");
    if (diet === "seafood") {
      const hasMeat = meal.ingredients.some((item) => /chicken|pork|beef/i.test(item.name));
      return !hasMeat && !meal.tags.includes("pork");
    }
    return true;
  });
  if (!pool.length) pool = MEALS.slice(0, 3);

  const available = ingredients
    .toLowerCase()
    .split(/[,;\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  const rank = (meal) => {
    const matches = available.filter((entry) =>
      meal.ingredients.some((item) => item.name.toLowerCase().includes(entry)),
    ).length;
    return costForHousehold(meal, size) - matches * 500;
  };
  const ranked = [...pool].sort((a, b) => rank(a) - rank(b));

  const slots = dayCount * 2;
  const picked = [];
  for (let index = 0; index < slots; index += 1) {
    picked.push(ranked[index % ranked.length]);
  }

  const plan = [];
  for (let day = 1; day <= dayCount; day += 1) {
    const meals = [picked[(day - 1) * 2], picked[(day - 1) * 2 + 1]].filter(Boolean);
    plan.push({
      day,
      meals: meals.map((meal) => {
        const estimatedCost = round2(costForHousehold(meal, size))
        return {
          ...meal,
          estimatedCost,
          perServing: round2(estimatedCost / meal.servings),
        }
      }),
    });
  }

  const byCost = [...pool].sort((a, b) => costForHousehold(a, size) - costForHousehold(b, size));
  let total = planTotal(plan);
  let guard = 0;

  while (total > budgetValue && guard < 80) {
    guard += 1;
    let target = null;
    plan.forEach((day) => {
      day.meals.forEach((meal) => {
        if (!target || meal.estimatedCost > target.meal.estimatedCost) target = { meal, day };
      });
    });
    if (!target) break;
    const replacement = byCost.find(
      (meal) => meal.id !== target.meal.id && costForHousehold(meal, size) < target.meal.estimatedCost,
    );
    if (!replacement) break;
    const index = target.day.meals.findIndex((meal) => meal.id === target.meal.id);
    const estimatedCost = round2(costForHousehold(replacement, size))
    target.day.meals[index] = {
      ...replacement,
      estimatedCost,
      perServing: round2(estimatedCost / replacement.servings),
    };
    total = planTotal(plan);
  }

  total = round2(total);
  const withinBudget = total <= budgetValue;

  return {
    plan,
    total,
    budget: budgetValue,
    remaining: round2(budgetValue - total),
    withinBudget,
    household: size,
    days: dayCount,
    diet,
    costPerDay: round2(total / dayCount),
    costPerPerson: round2(total / (dayCount * size)),
  };
}

export function planIngredients(plan) {
  const map = new Map();
  plan.forEach((day) => {
    day.meals.forEach((meal) => {
      meal.ingredients.forEach((item) => {
        const key = item.name;
        const current = map.get(key);
        if (current) {
          current.qty = round2(current.qty + item.qty);
        } else {
          map.set(key, { ...item, qty: item.qty });
        }
      });
    });
  });
  return [...map.values()];
}