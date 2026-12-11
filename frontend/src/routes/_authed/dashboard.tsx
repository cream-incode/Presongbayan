import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  ShoppingBasket,
  Wallet,
  CookingPot,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { myShoppingQuery, usePrices, useProducts } from "@/hooks/useCatalog";
import { useBudget } from "@/hooks/useBudget";
import { basketTotal, lineTotal } from "@/lib/shopping";
import { cheapest, pricesFor, publicPrices } from "@/lib/catalog";
import { peso, shortDate } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import ReliabilityBadge from "@/components/ReliabilityBadge";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — PresyongBayan" },
      { name: "description", content: "Your shopping list, budget and the latest verified market prices." },
    ],
  }),
  component: CustomerDashboard,
});

function CustomerDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const [budget] = useBudget();
  const { data: items } = useQuery({ ...myShoppingQuery(userId), enabled: !!userId });
  const { data: prices } = usePrices();
  const { data: products } = useProducts();

  const list = items ?? [];
  const total = basketTotal(list);
  const remaining = budget - total;
  const visible = publicPrices(prices ?? []);
  const verified = visible.filter((record) => record.status === "verified").slice(0, 5);
  const staples = (products ?? [])
    .map((product) => ({ product, low: cheapest(pricesFor(visible, product.id)) }))
    .filter((row) => row.low)
    .sort((a, b) => Number(a.low.price) - Number(b.low.price))
    .slice(0, 4);

  const firstName = (user?.full_name || "there").split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow="Customer dashboard"
        title={`Kumusta, ${firstName}.`}
        description="Your basket, your budget and the freshest price records — all in one place."
        actions={
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[hsl(var(--forest-deep))]"
          >
            Compare prices <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Shopping list"
            value={`${list.length} items`}
            hint="Lines with their vendor and reliability"
            icon={ShoppingBasket}
          />
          <StatCard
            label="Estimated basket"
            value={peso(total)}
            hint={`Budget ${peso(budget)}`}
            icon={TrendingUp}
          />
          <StatCard
            label={remaining < 0 ? "Over budget" : "Budget remaining"}
            value={peso(Math.abs(remaining))}
            hint={remaining < 0 ? "Trim a line or switch vendor" : "Available for the next market run"}
            icon={Wallet}
            accent={remaining < 0 ? "text-[#8E3B31]" : "text-emerald-700"}
          />
          <StatCard
            label="Verified records"
            value={`${visible.filter((record) => record.status === "verified").length}`}
            hint="Reviewed prices in the catalogue"
            icon={BadgeCheck}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Your list at a glance</p>
              <Link to="/shopping-list" className="text-xs font-semibold text-emerald-800 hover:text-primary">
                Manage list
              </Link>
            </div>
            {list.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <p className="text-sm font-semibold">Nothing on the list yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add a few staples from the comparison table to start.
                </p>
                <Link to="/compare" className="mt-4 inline-block text-xs font-bold text-emerald-800">
                  Browse prices →
                </Link>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {list.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-sm">
                        {item.emoji || "🛒"}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.product_name}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {item.quantity} × {peso(item.unit_price)} · {item.market_name}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold">{peso(lineTotal(item))}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
              <Link
                to="/meal-planner"
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold text-primary transition hover:bg-[hsl(var(--pale-sage))]"
              >
                <CookingPot className="h-3.5 w-3.5" /> Plan meals
              </Link>
              <Link
                to="/budget"
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold text-primary transition hover:bg-[hsl(var(--pale-sage))]"
              >
                <Wallet className="h-3.5 w-3.5" /> Budget calculator
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-white p-5">
              <p className="text-sm font-bold">Recently verified prices</p>
              <ul className="mt-3 divide-y divide-border">
                {verified.length === 0 && (
                  <li className="py-4 text-xs text-muted-foreground">No verified records yet.</li>
                )}
                {verified.map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{record.product_name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {record.market_name} · {shortDate(record.last_updated)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{peso(record.price)}</p>
                      <ReliabilityBadge status={record.status} className="mt-0.5" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5">
              <p className="text-sm font-bold">Lowest listed staples today</p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {staples.map(({ product, low }) => (
                  <li key={product.id} className="rounded-xl bg-[hsl(var(--ivory))] p-3">
                    <p className="text-xs font-semibold text-foreground">
                      {product.emoji} {product.name}
                    </p>
                    <p className="mt-1 font-heading text-sm font-extrabold text-primary">{peso(low.price)}</p>
                    <p className="text-[10px] text-muted-foreground">{low.unit}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}