import { Link } from "react-router-dom";
import { ArrowRight, Info } from "lucide-react";
import { Image } from "@/components/ui/image";
import Reveal from "@/components/Reveal";
import { peso } from "@/lib/format";
import { HOME_SAMPLE_MEALS } from "@/lib/samplePrices";

const MEAL_IMAGE =
  "https://media.base44.com/images/public/6afc7e04ad1eeffbac56d3b9/6f3acb8b9_generated_image.png";

export default function MealPreview() {
  return (
    <section className="border-y border-border bg-[hsl(var(--pale-sage))] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal className="order-2 lg:order-1">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-white p-2 shadow-[0_30px_70px_-55px_rgba(23,76,56,0.6)]">
              <Image
                src={MEAL_IMAGE}
                alt="Filipino home-cooked meal of adobo, vegetables and steamed rice"
                className="h-[300px] w-full rounded-[1.35rem] object-cover sm:h-[380px]"
              />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 backdrop-blur">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    Plan for 4 people
                  </p>
                  <p className="text-sm font-bold text-foreground">3 days · ₱1,150 estimated</p>
                </div>
                <span className="rounded-full bg-[hsl(var(--lime))] px-3 py-1 text-[11px] font-bold text-[hsl(var(--forest-deep))]">
                  Within budget
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} className="order-1 lg:order-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              AI-assisted meal planner
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">
              Budget meals that start from real ingredient costs.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Tell the planner your budget, household size, number of days and food preferences. It returns
              Filipino meal suggestions costed from ingredient prices, each with quantities, a short description
              and basic cooking steps.
            </p>

            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-emerald-700/15 bg-white/70 p-4">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Prototype notice:</span> suggestions are produced
                by a rule-based planner using this system&apos;s own sample ingredient prices, not a live AI model
                or live market feed.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {HOME_SAMPLE_MEALS.map((meal) => (
                <div
                  key={meal.name}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-white px-4 py-3.5 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-700/25 hover:shadow-[0_18px_36px_-30px_rgba(23,76,56,0.6)]"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{meal.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{meal.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-sm font-extrabold text-primary">{peso(meal.cost)}</p>
                    <p className="text-[10px] text-muted-foreground">serves {meal.servings}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/meal-planner"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-primary"
            >
              Open the meal planner
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}