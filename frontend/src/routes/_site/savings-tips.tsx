import { useMemo } from "react";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Lightbulb, PiggyBank, ShoppingBasket, Snowflake } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import { MEALS, mealCost } from "@/lib/meals";
import { peso } from "@/lib/format";

export const Route = createFileRoute("/_site/savings-tips")({
  head: () => ({
    meta: [
      { title: "Savings Tips — PresyongBayan" },
      {
        name: "description",
        content:
          "Practical ways Filipino households can spend less on groceries: buy timing, storage, substitutions and cheap but filling meals.",
      },
    ],
  }),
  component: SavingsTipsPage,
});

const GROUPS = [
  {
    icon: ShoppingBasket,
    title: "Before you leave the house",
    tips: [
      "Write the list from your meal plan, not from the shelf. A list built around meals you already planned stops impulse buying.",
      "Check the reliability state of a price before you budget around it. Outdated records can be more than 30 days old.",
      "Compare the same unit. A ₱60 bundle of pechay and a ₱120 kilo are not the same purchase until you know how many bundles make a kilo.",
      "Buy the bigger cut only when you can store it. A cheap 5 kg sack saves nothing if half spoils.",
    ],
  },
  {
    icon: Lightbulb,
    title: "At the market",
    tips: [
      "Shop the last two hours. Wet market vendors discount vegetables and fish that will not keep overnight.",
      "Buy vegetables in the morning and meat in the afternoon when stalls start clearing stock.",
      "Ask for the price per kilo, never the price per pile. Piles hide the real unit cost.",
      "Build a rotation: Baclaran for seafood, Cubao for vegetables, Marikina for pork. One trip per market per month beats three trips a week.",
    ],
  },
  {
    icon: Snowflake,
    title: "Making it last",
    tips: [
      "Portion meat into meal-sized packs before freezing. You thaw only what you will cook.",
      "Wrap leafy greens in paper, not plastic, and they keep several days longer.",
      "Turn overripe tomatoes into a base sauce and freeze it in ice cube trays.",
      "Repurpose leftovers: yesterday's adobo becomes tomorrow's adobo flakes with rice.",
    ],
  },
  {
    icon: PiggyBank,
    title: "Stretching the budget",
    tips: [
      "Anchor two dinners a week on monggo, tofu or eggs. They cost a fraction of a meat main and still fill the table.",
      "Stretch a meat dish with vegetables. A quarter kilo of pork plus squash feeds the same four people as a half kilo alone.",
      "Cook rice by the cup, not by the pot. Leftover rice is the most common thing thrown away.",
      "Set a weekly ceiling and log every trip. Households that track spending cut it faster than households that only plan.",
    ],
  },
];

function SavingsTipsPage() {
  const cheapest = useMemo(
    () =>
      MEALS.map((meal) => ({
        id: meal.id,
        name: meal.name,
        perServing: mealCost(meal) / meal.servings,
        total: mealCost(meal),
        servings: meal.servings,
      }))
        .sort((a, b) => a.perServing - b.perServing)
        .slice(0, 4),
    [],
  );

  return (
    <>
      <PageHeader
        eyebrow="Savings guide"
        title="Small habits, real savings on the same meals."
        description="Practical tips from how Filipino households actually shop, cook and store food, plus the cheapest meals in the PresyongBayan recipe library right now."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">Cheapest per serving</p>
              <h2 className="mt-1 font-heading text-xl font-extrabold">Four meals that stretch a budget furthest</h2>
            </div>
            <Link
              to="/recipe-library"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[hsl(var(--forest-deep))]"
            >
              Recipe library <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cheapest.map((meal) => (
              <div key={meal.id} className="rounded-xl border border-border bg-[hsl(var(--ivory))] p-4">
                <p className="text-sm font-bold leading-tight">{meal.name}</p>
                <p className="mt-2 font-heading text-xl font-extrabold text-primary">{peso(meal.perServing)}</p>
                <p className="text-[11px] text-muted-foreground">
                  per serving · {peso(meal.total)} for {meal.servings}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <section key={group.title} className="rounded-2xl border border-border bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <h2 className="text-base font-bold">{group.title}</h2>
                </div>
                <ul className="mt-4 space-y-3">
                  {group.tips.map((tip) => (
                    <li key={tip} className="flex gap-2.5 text-sm leading-relaxed text-foreground/80">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[hsl(var(--lime))]" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-primary">Turn these tips into a plan</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-primary/80">
              Set your budget, let the planner suggest meals, then send the ingredients straight to your shopping
              list with today's prices attached.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              to="/meal-planner"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Open meal planner
            </Link>
            <Link
              to="/budget"
              className="rounded-full border border-primary/20 bg-white px-5 py-2.5 text-sm font-semibold text-primary"
            >
              Budget calculator
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}