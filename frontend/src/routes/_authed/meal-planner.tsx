import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Info, Sparkles, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { generateMealPlan } from "@/lib/mealPlanner";
import { addMealToShoppingList } from "@/lib/mealShopping";
import { peso } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import MealPlanForm from "@/components/meals/MealPlanForm";
import MealCard from "@/components/meals/MealCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/meal-planner")({
  head: () => ({
    meta: [
      { title: "Meal Planner — PresyongBayan" },
      {
        name: "description",
        content: "Rule-based budget meal planning for Filipino households, costed from ingredient prices.",
      },
    ],
  }),
  component: MealPlannerPage,
});

function MealPlannerPage() {
  const { user } = useAuth();
  const { data: products } = useProducts();
  const { data: prices } = usePrices();
  const [result, setResult] = useState(null);
  const [adding, setAdding] = useState(null);

  const handleGenerate = (values) => {
    setResult(generateMealPlan(values));
  };

  const handleAddMeal = async (meal) => {
    if (!user?.id) return;
    setAdding(meal.id);
    try {
      const { added, skipped } = await addMealToShoppingList({
        meal,
        products,
        prices,
        userId: user.id,
      });
      if (added.length) toast.success(`${added.length} ingredients added to your shopping list`);
      if (skipped.length) toast.message(`Not in the catalogue: ${skipped.join(", ")}`);
    } catch {
      toast.error("Could not add those ingredients. Please try again.");
    } finally {
      setAdding(null);
    }
  };

  const handleAddWholePlan = async () => {
    if (!result || !user?.id) return;
    setAdding("plan");
    const added = new Set();
    const skipped = new Set();
    try {
      for (const day of result.plan) {
        for (const meal of day.meals) {
          // eslint-disable-next-line no-await-in-loop
          const outcome = await addMealToShoppingList({ meal, products, prices, userId: user.id });
          outcome.added.forEach((name) => added.add(name));
          outcome.skipped.forEach((name) => skipped.add(name));
        }
      }
      toast.success(`${added.size} ingredients added for ${result.days} days`);
      if (skipped.size) toast.message(`Not in the catalogue: ${[...skipped].join(", ")}`);
    } catch {
      toast.error("Could not add the plan. Please try again.");
    } finally {
      setAdding(null);
    }
  };

  const dailyTarget = result ? result.budget / result.days : 0;

  return (
    <>
      <PageHeader
        eyebrow="AI-assisted meal planner"
        title="Plan meals that respect the budget."
        description="Enter a budget, household size and the days you need to cover. The planner builds a Filipino meal plan from ingredient prices, then lets you push every ingredient into your shopping list."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
          <p className="text-xs leading-relaxed text-primary/80">
            <span className="font-bold">Prototype notice:</span> suggestions come from a rule-based planner using
            this system&apos;s own meal library and sample ingredient prices. No live AI model and no live market
            feed are connected.
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[21rem_1fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <MealPlanForm onGenerate={handleGenerate} busy={false} />
          </div>

          <div>
            {!result ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                  <Sparkles className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h2 className="mt-5 text-lg font-bold">No plan yet</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Fill in the budget, household size and days, then generate a plan. Each meal shows its
                  ingredient cost, quantities and basic preparation steps.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-2xl border border-border bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                        Plan summary · {result.days} days · {result.household} people
                      </p>
                      <p className="mt-2 font-heading text-3xl font-extrabold text-primary">
                        {peso(result.total)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {peso(result.costPerDay)} per day · {peso(result.costPerPerson)} per person per day
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                          result.withinBudget
                            ? "border-[#BEDDC8] bg-[#E8F4EB] text-[#1B5B3B]"
                            : "border-[#EFD3CE] bg-[#FBEDEA] text-[#8E3B31]"
                        }`}
                      >
                        {result.withinBudget
                          ? `${peso(result.remaining)} under budget`
                          : `${peso(Math.abs(result.remaining))} over budget`}
                      </span>
                      <p className="mt-2 text-[11px] text-muted-foreground">Budget {peso(result.budget)}</p>
                    </div>
                  </div>
                  <Button
                    className="mt-4 w-full rounded-full"
                    variant="outline"
                    onClick={handleAddWholePlan}
                    disabled={adding === "plan"}
                  >
                    {adding === "plan" ? "Adding ingredients…" : "Add all ingredients to shopping list"}
                  </Button>
                </div>

                {result.plan.map((day) => {
                  const dayTotal = day.meals.reduce((sum, meal) => sum + meal.estimatedCost, 0);
                  const overDay = dayTotal > dailyTarget;
                  return (
                    <section key={day.day}>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                        <h2 className="text-sm font-bold text-foreground">Day {day.day}</h2>
                        <p
                          className={`text-[11px] font-semibold ${
                            overDay ? "text-[#8E3B31]" : "text-emerald-800"
                          }`}
                        >
                          {peso(dayTotal)} · {overDay ? "above" : "within"} daily target {peso(dailyTarget)}
                        </p>
                      </div>
                      <div className="space-y-2.5">
                        {day.meals.map((meal, index) => (
                          <div key={`${day.day}-${meal.id}-${index}`}>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                              {index === 0 ? "Lunch" : "Dinner"}
                            </p>
                            <MealCard meal={meal} onAdd={handleAddMeal} adding={adding === meal.id} />
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}

                <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <UtensilsCrossed className="h-3.5 w-3.5" /> Costs use the lowest listed sample price per
                  ingredient and are adjusted to your household size.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
