import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { History, Receipt, ShoppingBasket, TrendingUp } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { myShoppingQuery } from "@/hooks/useCatalog";
import { peso, shortDate } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import TrendChart from "@/components/charts/TrendChart";

export const Route = createFileRoute("/_authed/expense-history")({
  head: () => ({
    meta: [
      { title: "Expense History — PresyongBayan" },
      {
        name: "description",
        content: "A log of your shopping trips and total spending over time, built from your saved shopping list.",
      },
    ],
  }),
  component: ExpenseHistoryPage,
});

function lineTotal(item) {
  const unitPrice = Number(item.unit_price);
  const quantity = Number(item.quantity);
  if (!Number.isFinite(unitPrice) || unitPrice < 0 || !Number.isFinite(quantity) || quantity <= 0) return 0;
  return unitPrice * quantity;
}

function ExpenseHistoryPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    ...myShoppingQuery(userId ?? ""),
    enabled: Boolean(userId),
  });

  const trips = useMemo(() => {
    const buckets = new Map();
    items.forEach((item) => {
      const day = String(item.created_date || "").slice(0, 10);
      if (!day) return;
      if (!buckets.has(day)) buckets.set(day, []);
      buckets.get(day).push(item);
    });

    return [...buckets.entries()]
      .map(([day, dayItems]) => ({
        day,
        items: dayItems,
        total: dayItems.reduce((sum, item) => sum + lineTotal(item), 0),
      }))
      .sort((a, b) => b.day.localeCompare(a.day));
  }, [items]);

  const chartData = useMemo(
    () =>
      [...trips]
        .sort((a, b) => a.day.localeCompare(b.day))
        .map((trip) => ({ label: shortDate(trip.day), total: Math.round(trip.total * 100) / 100 })),
    [trips],
  );

  const totalSpent = trips.reduce((sum, trip) => sum + trip.total, 0);
  const biggest = trips.reduce((top, trip) => (trip.total > (top?.total ?? 0) ? trip : top), null);
  const average = trips.length ? totalSpent / trips.length : 0;

  return (
    <>
      <PageHeader
        eyebrow="Spending"
        title="What your market trips actually cost."
        description="Every saved shopping list is grouped into a trip by the day you added the items, so you can see how much a basket costs over time."
        actions={
          <Link
            to="/shopping-list"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <ShoppingBasket className="h-4 w-4" /> Open shopping list
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total recorded" value={peso(totalSpent)} hint="Across every saved trip" icon={Receipt} />
          <StatCard label="Trips" value={`${trips.length}`} hint="Shopping days with saved items" icon={History} />
          <StatCard
            label="Average basket"
            value={peso(average)}
            hint="Mean spend per trip"
            icon={TrendingUp}
            accent="text-emerald-700"
          />
          <StatCard
            label="Largest trip"
            value={biggest ? peso(biggest.total) : "—"}
            hint={biggest ? shortDate(biggest.day) : "No trips yet"}
            icon={TrendingUp}
            accent="text-[#855A18]"
          />
        </div>

        {isLoading ? (
          <div className="mt-6 h-80 animate-pulse rounded-2xl border border-border bg-secondary/60" />
        ) : !userId ? (
          <div className="mt-6 rounded-2xl border border-border bg-white px-6 py-12 text-center">
            <h2 className="text-base font-bold">Account information unavailable</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please sign in again to view your spending history.</p>
          </div>
        ) : isError ? (
          <div className="mt-6 rounded-2xl border border-border bg-white px-6 py-12 text-center">
            <h2 className="text-base font-bold">Could not load spending history.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Check your connection and try again.</p>
            <button type="button" className="mt-4 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground" onClick={() => void refetch()}>Try again</button>
          </div>
        ) : trips.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
              <Receipt className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-lg font-bold">No spending recorded yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Add items to your shopping list and they will appear here as a trip, with the prices attached when
              you added them.
            </p>
            <Link
              to="/shopping-list"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Start a shopping list
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-bold">Spending over time</h2>
                  <p className="text-xs text-muted-foreground">Total value of the basket saved on each day</p>
                </div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {trips.length} trips
                </p>
              </div>
              <div className="mt-5">
                <TrendChart
                  data={chartData}
                  height={260}
                  series={[{ key: "total", label: "Basket total", color: "#174C38" }]}
                />
              </div>
            </div>

            <div className="space-y-3">
              {trips.map((trip) => (
                <article key={trip.day} className="rounded-2xl border border-border bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
                    <div>
                      <p className="text-sm font-bold">{shortDate(trip.day)}</p>
                      <p className="text-[11px] text-muted-foreground">{trip.items.length} items</p>
                    </div>
                    <p className="font-heading text-lg font-extrabold text-primary">{peso(trip.total)}</p>
                  </div>
                  <ul className="divide-y divide-border">
                    {trip.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                        <span className="min-w-0 truncate">
                          {item.emoji ? `${item.emoji} ` : ""}
                          {item.product_name}
                          <span className="text-muted-foreground">
                            {" "}
                            · {item.quantity} × {peso(item.unit_price)}
                          </span>
                        </span>
                        <span className="shrink-0 font-semibold">{peso(lineTotal(item))}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Trips are derived from the items currently saved in your shopping list, priced at the amount recorded
          when you added them. Clearing your list clears the matching history.
        </p>
      </div>
    </>
  );
}