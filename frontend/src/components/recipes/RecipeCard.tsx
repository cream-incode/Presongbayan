import { Clock, Leaf, Users } from "lucide-react";
import { peso } from "@/lib/format";
import { mealCost } from "@/lib/meals";
import { isInSeason } from "@/lib/seasonal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function RecipeCard({ meal, monthIndex, monthName }) {
  const total = mealCost(meal);
  const perServing = total / meal.servings;
  const hasMonth = typeof monthIndex === "number";
  const seasonal = hasMonth ? meal.ingredients.filter((item) => isInSeason(item.name, monthIndex)) : [];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex h-full flex-col rounded-2xl border border-border bg-white p-5 text-left transition hover:border-emerald-700/30 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-tight">{meal.name}</h3>
            <span className="shrink-0 rounded-full bg-[hsl(var(--pale-sage))] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-primary">
              {peso(perServing, { decimals: 2 })}/serving
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{meal.description}</p>

          <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-muted-foreground">
              <Clock className="h-3 w-3" /> {meal.prep}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-muted-foreground">
              <Users className="h-3 w-3" /> {meal.servings} servings
            </span>
            {seasonal.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EB] px-2 py-1 text-[#1B5B3B]">
                <Leaf className="h-3 w-3" /> {seasonal.length} in season
              </span>
            )}
          </div>

          <p className="mt-auto pt-4 text-[11px] font-semibold text-emerald-800">
            {peso(total)} for the whole pot · view recipe
          </p>
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{meal.name}</DialogTitle>
          <DialogDescription>{meal.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
              Ingredients · estimated {peso(total)}
            </p>
            <ul className="mt-2 space-y-1.5">
              {meal.ingredients.map((item) => {
                const inSeason = hasMonth && isInSeason(item.name, monthIndex);
                return (
                  <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-foreground/85">
                      {item.name}
                      <span className="text-muted-foreground"> · {item.qty} {item.unit}</span>
                      {inSeason && (
                        <span className="ml-2 rounded-full bg-[#E8F4EB] px-2 py-0.5 text-[10px] font-bold text-[#1B5B3B]">
                          in season
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-semibold">{peso(item.qty * item.unit_price)}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">Steps</p>
            <ol className="mt-2 space-y-2">
              {meal.steps.map((step, index) => (
                <li key={step} className="flex gap-2.5 text-sm leading-relaxed text-foreground/85">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-secondary text-[10px] font-bold text-primary">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <p className="rounded-xl bg-[hsl(var(--ivory))] px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
            Costs are estimated from PresyongBayan sample prices. In season this {monthName}:{" "}
            {seasonal.length ? seasonal.map((item) => item.name).join(", ") : "no ingredients from this list"}.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}