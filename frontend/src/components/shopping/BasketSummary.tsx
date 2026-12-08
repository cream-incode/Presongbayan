import { Link } from "react-router-dom";
import { Calculator } from "lucide-react";
import { peso } from "@/lib/format";
import { groupByMarket } from "@/lib/shopping";

export default function BasketSummary({ items, total, budget, onBudgetChange }) {
  const remaining = budget - total;
  const used = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0;
  const markets = groupByMarket(items);

  return (
    <div className="rounded-2xl border border-border bg-white p-5 lg:sticky lg:top-24">
      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">Basket summary</p>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Items</dt>
          <dd className="font-semibold">{items.length}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Estimated total</dt>
          <dd className="font-heading text-xl font-extrabold text-primary">{peso(total)}</dd>
        </div>
      </dl>

      <label className="mt-4 block">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Shopping budget
        </span>
        <div className="mt-1.5 flex items-center rounded-xl border border-border bg-white px-3">
          <span className="text-sm font-semibold text-muted-foreground">₱</span>
          <input
            type="number"
            min="0"
            step="50"
            value={budget}
            onChange={(event) => onBudgetChange(event.target.value)}
            className="h-10 w-full bg-transparent px-2 text-sm font-semibold outline-none"
            aria-label="Shopping budget"
          />
        </div>
      </label>

      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              remaining < 0 ? "bg-[#B4553F]" : "bg-[hsl(var(--emerald))]"
            }`}
            style={{ width: `${used}%` }}
          />
        </div>
        <p
          className={`mt-2 text-sm font-bold ${
            remaining < 0 ? "text-[#8E3B31]" : "text-emerald-800"
          }`}
        >
          {remaining < 0
            ? `${peso(Math.abs(remaining))} over budget`
            : `${peso(remaining)} left of ${peso(budget)}`}
        </p>
        {remaining < 0 && (
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            Remove an item or choose a cheaper verified record to get back within budget.
          </p>
        )}
      </div>

      {markets.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            By market
          </p>
          <ul className="mt-2 space-y-1.5">
            {markets.map((group) => (
              <li key={group.market} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-muted-foreground">{group.market}</span>
                <span className="font-semibold text-foreground">{peso(group.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link
        to="/budget"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-bold text-primary transition hover:border-emerald-700/30 hover:bg-[hsl(var(--pale-sage))]"
      >
        <Calculator className="h-3.5 w-3.5" /> Open budget calculator
      </Link>
    </div>
  );
}