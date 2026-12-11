import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { TrendingDown, Wallet, TriangleAlert, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { myShoppingQuery, usePrices } from "@/hooks/useCatalog";
import { useBudget } from "@/hooks/useBudget";
import { basketTotal, lineTotal } from "@/lib/shopping";
import { CATEGORY_LABELS, pricesFor, pricesForUnit, publicPrices } from "@/lib/catalog";
import { peso, pesoShort } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/budget")({
  head: () => ({
    meta: [
      { title: "Budget Calculator â€” PresyongBayan" },
      { name: "description", content: "Set a household budget and see what your market basket really costs." },
    ],
  }),
  component: BudgetPage,
});

const PRESETS = [1000, 2000, 3000, 5000];

function BudgetPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const [budget, setBudget] = useBudget();
  const { data: items } = useQuery({ ...myShoppingQuery(userId), enabled: !!userId });
  const { data: prices } = usePrices();

  const list = items ?? [];
  const total = basketTotal(list);
  const remaining = budget - total;
  const used = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0;

  const byCategory = Object.entries(
    list.reduce<Record<string, number>>((acc, item) => {
      const key = item.category || "pantry";
      acc[key] = (acc[key] || 0) + lineTotal(item);
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const allPrices = publicPrices(prices ?? []);
  const alternatives = list
    .map((item) => {
      const compatiblePrices = pricesForUnit(
        pricesFor(allPrices, item.product_id),
        item.unit,
      );
      const others = compatiblePrices
        .filter(
          (record) =>
            Number.isFinite(Number(record.price)) &&
            Number(record.price) < Number(item.unit_price),
        )
        .sort((a, b) => Number(a.price) - Number(b.price));
      if (!others.length) return null;
      const cheaper = others[0];
      return {
        item,
        cheaper,
        saving: (Number(item.unit_price) - Number(cheaper.price)) * Number(item.quantity || 0),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.saving - a.saving)
    .slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow="Budget calculator"
        title="Set the budget. See the basket answer."
        description="The same shopping list, looked at from the budget side: what is left, what is pushing you over, and where a different vendor would save money."
        actions={
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/shopping-list">Edit shopping list</Link>
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                Household budget
              </p>
              <Wallet className="h-4 w-4 text-primary" strokeWidth={1.8} />
            </div>
            <div className="mt-2 flex items-center rounded-xl border border-border px-3">
              <span className="text-sm font-semibold text-muted-foreground">â‚±</span>
              <input
                type="number"
                min="0"
                step="50"
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value) || 0)}
                aria-label="Household budget"
                className="h-11 w-full bg-transparent px-2 font-heading text-xl font-extrabold text-primary outline-none"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBudget(preset)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    budget === preset
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-emerald-700/30 hover:text-foreground"
                  }`}
                >
                  {pesoShort(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
              Basket total
            </p>
            <p className="mt-3 font-heading text-3xl font-extrabold text-foreground">{peso(total)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {list.length} {list.length === 1 ? "item" : "items"} Â· {used}% of budget
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  remaining < 0 ? "bg-[#B4553F]" : "bg-[hsl(var(--emerald))]"
                }`}
                style={{ width: `${used}%` }}
              />
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 ${
              remaining < 0
                ? "border-[#EFD3CE] bg-[#FBEDEA]"
                : "border-[#BEDDC8] bg-[#E8F4EB]"
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
              {remaining < 0 ? "Over budget by" : "Remaining budget"}
            </p>
            <p
              className={`mt-3 font-heading text-3xl font-extrabold ${
                remaining < 0 ? "text-[#8E3B31]" : "text-[#1B5B3B]"
              }`}
            >
              {peso(Math.abs(remaining))}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {remaining < 0
                ? "Trim an item, or compare a lower-priced listing with the same unit below."
                : "Still available for the rest of the week."}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-2xl border border-border bg-white p-5">
            <p className="text-sm font-bold">Where the budget goes</p>
            {byCategory.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">
                Add items to your shopping list to see the breakdown.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {byCategory.map(([category, amount]) => {
                  const share = total > 0 ? Math.round((amount / total) * 100) : 0;
                  return (
                    <li key={category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          {CATEGORY_LABELS[category] ?? "Other"}
                        </span>
                        <span className="text-muted-foreground">
                          {peso(amount)} Â· {share}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-[hsl(var(--emerald))] transition-all duration-500"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-emerald-700" strokeWidth={1.9} />
              <p className="text-sm font-bold">Cheaper alternatives in your basket</p>
            </div>
            {alternatives.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                No lower-priced listing with a matching unit is currently available for these basket items.
                Check each record's reliability and update date before switching vendors.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {alternatives.map(({ item, cheaper, saving }) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold">{item.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {cheaper.vendor_name} Â· {cheaper.market_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-800">Save {peso(saving)}</p>
                      <p className="text-[11px] text-muted-foreground">{peso(cheaper.price)} {cheaper.unit}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {remaining < 0 && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#EFD3CE] bg-[#FBEDEA] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8E3B31]" />
              <p className="text-sm leading-relaxed text-[#8E3B31]">
                Your basket is {peso(Math.abs(remaining))} over budget. Removing the most expensive line item
                usually closes the gap fastest.
              </p>
            </div>
            <Button asChild variant="outline" className="shrink-0 rounded-full">
              <Link to="/shopping-list">
                Review list <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
