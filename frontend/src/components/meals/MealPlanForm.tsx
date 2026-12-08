import { useState } from "react";
import { Sparkles } from "lucide-react";
import { DIET_OPTIONS } from "@/lib/meals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MealPlanForm({ onGenerate, busy }) {
  const [budget, setBudget] = useState("1200");
  const [household, setHousehold] = useState("4");
  const [days, setDays] = useState("3");
  const [diet, setDiet] = useState("any");
  const [ingredients, setIngredients] = useState("");

  return (
    <form
      className="rounded-2xl border border-border bg-white p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        onGenerate({ budget, household, days, diet, ingredients });
      }}
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">Plan inputs</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="budget" className="text-xs font-semibold text-muted-foreground">
            Budget (₱)
          </Label>
          <Input
            id="budget"
            type="number"
            min="50"
            step="50"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            className="mt-1.5 h-10 rounded-xl"
          />
        </div>
        <div>
          <Label htmlFor="household" className="text-xs font-semibold text-muted-foreground">
            Household size
          </Label>
          <Input
            id="household"
            type="number"
            min="1"
            max="12"
            value={household}
            onChange={(event) => setHousehold(event.target.value)}
            className="mt-1.5 h-10 rounded-xl"
          />
        </div>
        <div>
          <Label htmlFor="days" className="text-xs font-semibold text-muted-foreground">
            Days to plan
          </Label>
          <Input
            id="days"
            type="number"
            min="1"
            max="14"
            value={days}
            onChange={(event) => setDays(event.target.value)}
            className="mt-1.5 h-10 rounded-xl"
          />
        </div>
      </div>

      <div className="mt-4">
        <Label className="text-xs font-semibold text-muted-foreground">Food preference</Label>
        <Select value={diet} onValueChange={setDiet}>
          <SelectTrigger className="mt-1.5 h-10 rounded-xl">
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
      </div>

      <div className="mt-4">
        <Label htmlFor="ingredients" className="text-xs font-semibold text-muted-foreground">
          Ingredients already at home (optional)
        </Label>
        <Textarea
          id="ingredients"
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
          placeholder="e.g. garlic, onions, cooking oil, rice"
          className="mt-1.5 min-h-[76px] rounded-xl text-sm"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Meals that already use these are prioritised, so you buy less.
        </p>
      </div>

      <Button type="submit" className="mt-5 w-full rounded-full" disabled={busy}>
        <Sparkles className="mr-2 h-4 w-4" /> {busy ? "Building your plan…" : "Generate meal plan"}
      </Button>
    </form>
  );
}