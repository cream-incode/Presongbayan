import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, UtensilsCrossed } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import RecipeCard from "@/components/recipes/RecipeCard";
import { DIET_OPTIONS, MEALS, mealCost } from "@/lib/meals";
import { SEASONAL, isInSeason } from "@/lib/seasonal";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_site/recipe-library")({
  head: () => ({
    meta: [
      { title: "Recipe Library — PresyongBayan" },
      {
        name: "description",
        content:
          "Filipino recipes with the cost of every ingredient from local market prices, filterable by diet, budget per serving and what is in season.",
      },
    ],
  }),
  component: RecipeLibraryPage,
});

const BUDGETS = [
  { value: "any", label: "Any cost" },
  { value: "40", label: "Under ₱40 a serving" },
  { value: "60", label: "Under ₱60 a serving" },
  { value: "90", label: "Under ₱90 a serving" },
];

function RecipeLibraryPage() {
  const [term, setTerm] = useState("");
  const [diet, setDiet] = useState("any");
  const [budget, setBudget] = useState("any");
  const [month, setMonth] = useState("now");
  const [resolvedMonth, setResolvedMonth] = useState(null);

  useEffect(() => {
    setResolvedMonth(new Date().getMonth());
  }, []);

  const monthIndex =
    month === "all" ? null : month === "now" || month === "season" ? resolvedMonth : Number(month);

  const meals = useMemo(() => {
    const search = term.trim().toLowerCase();

    return MEALS.map((meal) => {
      const total = mealCost(meal);
      return {
        meal,
        perServing: total / meal.servings,
        seasonalCount:
          typeof monthIndex === "number"
            ? meal.ingredients.filter((item) => isInSeason(item.name, monthIndex)).length
            : 0,
      };
    })
      .filter((row) => {
        if (diet !== "any" && !row.meal.tags.includes(diet)) return false;
        if (budget !== "any" && row.perServing > Number(budget)) return false;
        if (month === "season" && row.seasonalCount === 0) return false;
        if (!search) return true;
        return [row.meal.name, row.meal.description, ...row.meal.tags].some((value) =>
          value.toLowerCase().includes(search),
        );
      })
      .sort((a, b) => a.perServing - b.perServing);
  }, [term, diet, budget, month, monthIndex]);

  return (
    <>
      <PageHeader
        eyebrow="Recipe library"
        title="Cook with what is cheap this month."
        description="Every recipe is costed against PresyongBayan sample prices, so you can see what a pot costs before you commit to it."
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search a dish or ingredient"
              className="h-11 rounded-full bg-white pl-9"
              aria-label="Search recipes"
            />
          </div>
          <Select value={diet} onValueChange={setDiet}>
            <SelectTrigger className="h-11 w-full rounded-full bg-white sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIET_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={budget} onValueChange={setBudget}>
            <SelectTrigger className="h-11 w-full rounded-full bg-white sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BUDGETS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { value: "now", label: "In season now" },
              { value: "all", label: "All year" },
              { value: "season", label: "Only seasonal" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMonth(option.value)}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  month === option.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
            <select
              value={month === "now" || month === "all" || month === "season" ? "" : month}
              onChange={(event) => setMonth(event.target.value || "now")}
              className="h-9 rounded-full border border-border bg-white px-3 text-xs font-semibold text-foreground"
              aria-label="Choose a month"
            >
              <option value="">
                {month === "all" ? "Every month" : month === "season" ? "Seasonal only" : "This month"}
              </option>
              {SEASONAL.map((entry, index) => (
                <option key={entry.month} value={index}>
                  {entry.month}
                </option>
              ))}
            </select>
          </div>
          <p className="text-sm font-semibold">
            {meals.length} recipes
            <span className="font-normal text-muted-foreground">
              {typeof monthIndex === "number" ? ` · seasonal for ${SEASONAL[monthIndex]?.month}` : ""}
            </span>
          </p>
        </div>

        {meals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
              <UtensilsCrossed className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-lg font-bold">No recipe matches those filters</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Raise the cost ceiling, choose a different diet, or clear the search.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {meals.map((row) => (
              <RecipeCard
                key={row.meal.id}
                meal={row.meal}
                monthIndex={monthIndex}
                monthName={typeof monthIndex === "number" ? SEASONAL[monthIndex]?.month : "the whole year"}
              />
            ))}
          </div>
        )}

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Ingredient costs use the sample price records in this prototype. Seasonality follows the Philippine
          calendar for vegetables and may differ by province.
        </p>
      </div>
    </>
  );
}