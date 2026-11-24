import { useState } from "react";
import { ChevronDown, Clock, Plus, Users } from "lucide-react";
import { peso } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export default function MealCard({ meal, onAdd, adding }) {
  const [open, setOpen] = useState(false);
  const ingredientCost = meal.ingredients.reduce((sum, item) => sum + item.qty * item.unit_price, 0);

  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
      <div className="rounded-2xl border border-border bg-white transition-colors hover:border-emerald-700/20">
        <div className="flex flex-wrap items-start justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="font-heading text-[15px] font-bold text-foreground">{meal.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{meal.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> serves {meal.servings}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {meal.prep}
              </span>
              <span className="rounded-full bg-[hsl(var(--pale-sage))] px-2 py-0.5 font-semibold text-primary">
                {peso(meal.estimatedCost)} for your household
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={() => onAdd(meal)}
              disabled={adding}
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> {adding ? "Adding…" : "Add items"}
            </Button>
            <CollapsibleTrigger asChild>
              <button
                type="button"
                aria-label={open ? "Hide recipe" : "Show recipe"}
                className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent>
          <div className="border-t border-border px-4 pb-4 pt-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                  Ingredients · estimated {peso(ingredientCost)} at sample prices
                </p>
                <ul className="mt-2 space-y-1.5">
                  {meal.ingredients.map((item) => (
                    <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-foreground">
                        {item.name}{" "}
                        <span className="text-muted-foreground">
                          · {item.qty} {item.unit}
                        </span>
                      </span>
                      <span className="font-semibold text-muted-foreground">
                        {peso(item.qty * item.unit_price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                  Basic preparation
                </p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                  {meal.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}