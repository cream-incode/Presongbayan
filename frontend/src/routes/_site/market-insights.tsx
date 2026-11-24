import { useMemo } from "react";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPinned, TrendingUp } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import TrendChart from "@/components/charts/TrendChart";
import { usePriceHistory } from "@/hooks/useCommunity";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { CATEGORY_LABELS, publicPrices } from "@/lib/catalog";
import { peso } from "@/lib/format";
import { bestMonths, categoryMovement, citySeries } from "@/lib/insights";
import { percent, periodLabel } from "@/lib/trends";

export const Route = createFileRoute("/_site/market-insights")({
  head: () => ({
    meta: [
      { title: "Market Insights — PresyongBayan" },
      {
        name: "description",
        content:
          "Regional price movement across Metro Manila cities, category watchlists and the cheapest month to buy each essential commodity.",
      },
    ],
  }),
  component: MarketInsightsPage,
});

function MarketInsightsPage() {
  const { data: history = [], isLoading } = usePriceHistory();
  const { data: products = [] } = useProducts();
  const { data: prices = [] } = usePrices();

  const regional = useMemo(() => citySeries(history), [history]);
  const movement = useMemo(() => categoryMovement(history), [history]);
  const windows = useMemo(() => bestMonths(history, products).slice(0, 6), [history, products]);

  const coverage = useMemo(() => {
    const records = publicPrices(prices);
    const counts = new Map();
    records.forEach((record) => {
      counts.set(record.category, (counts.get(record.category) ?? 0) + 1);
    });
    return [...counts.entries()]
      .map(([category, count]) => ({ category, label: CATEGORY_LABELS[category] ?? category, count }))
      .sort((a, b) => b.count - a.count);
  }, [prices]);

  const maxBar = Math.max(1, ...movement.map((row) => Math.abs(row.change)));

  if (isLoading) {
    return (
      <>
        <PageHeader eyebrow="Insights" title="What the market is doing, region by region." description="Loading price history…" />
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-secondary/60" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="What the market is doing, region by region."
        description="Compare how prices move across cities, see which categories are climbing fastest, and check the month each staple is cheapest."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold">
                <MapPinned className="h-4 w-4 text-emerald-800" /> Regional price movement
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Average across all tracked commodities, per city, month by month
              </p>
            </div>
            <Link
              to="/price-trends"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-primary"
            >
              Single-commodity trends <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5">
            <TrendChart
              data={regional.data}
              height={300}
              showLegend
              series={regional.cities.map((city) => ({ key: city, label: city }))}
            />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {regional.cities.map((city) => {
              const points = regional.data.map((row) => row[city]).filter((value) => typeof value === "number");
              const first = points[0] ?? 0;
              const last = points[points.length - 1] ?? 0;
              const change = first ? ((last - first) / first) * 100 : 0;
              return (
                <div key={city} className="rounded-xl bg-[hsl(var(--ivory))] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{city}</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-primary">{peso(last)}</p>
                  <p className={`text-[11px] font-semibold ${change > 0 ? "text-[#8E3B31]" : "text-emerald-700"}`}>
                    {percent(change)} since the first month
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
            <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold">
              <TrendingUp className="h-4 w-4 text-emerald-800" /> Category watchlist
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Movement from the first month to the latest, and the swing between cheapest and dearest month
            </p>
            <ul className="mt-5 space-y-4">
              {movement.map((row) => {
                const width = Math.max(6, Math.round((Math.abs(row.change) / maxBar) * 100));
                const up = row.change > 0;
                return (
                  <li key={row.category}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-foreground">{row.label}</span>
                      <span className={`font-bold ${up ? "text-[#8E3B31]" : "text-emerald-700"}`}>
                        {percent(row.change)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className={`h-full rounded-full ${up ? "bg-[#B4553F]" : "bg-[#4F8A6B]"}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {row.products} products tracked · monthly swing {Math.round(row.spread)}%
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
              <h2 className="font-heading text-lg font-bold">Most tracked categories</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Where households and vendors record the most prices — the categories people watch hardest
              </p>
              <ul className="mt-4 space-y-2.5">
                {coverage.map((row) => (
                  <li key={row.category} className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{row.label}</span>
                    <span className="rounded-full bg-[hsl(var(--pale-sage))] px-2.5 py-1 text-[11px] font-bold text-primary">
                      {row.count} records
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">Plan a market trip</p>
              <p className="mt-2 text-xs leading-relaxed text-primary/80">
                Combine a cheap month with a low-price market: check the best month below, then open Market
                Locations for hours and vendors.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/market-locations"
                  className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Market locations
                </Link>
                <Link
                  to="/compare"
                  className="rounded-full border border-primary/20 bg-white px-4 py-2 text-xs font-bold text-primary"
                >
                  Compare prices
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white">
          <div className="border-b border-border px-5 py-3.5">
            <p className="text-sm font-bold">Best time to buy</p>
            <p className="text-[11px] text-muted-foreground">
              Cheapest recorded month per commodity, and what the gap to the dearest month is worth
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th className="px-5 py-2.5 font-bold">Commodity</th>
                  <th className="px-5 py-2.5 font-bold">Cheapest month</th>
                  <th className="px-5 py-2.5 text-right font-bold">Low</th>
                  <th className="px-5 py-2.5 text-right font-bold">High</th>
                  <th className="px-5 py-2.5 text-right font-bold">Saving</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {windows.map((row) => (
                  <tr key={row.productId}>
                    <td className="px-5 py-2.5 font-semibold">
                      {row.emoji} {row.name}
                    </td>
                    <td className="px-5 py-2.5 text-muted-foreground">
                      {row.low ? periodLabel(row.low.period) : "—"}
                    </td>
                    <td className="px-5 py-2.5 text-right font-bold text-primary">{peso(row.low?.avg ?? 0)}</td>
                    <td className="px-5 py-2.5 text-right text-muted-foreground">{peso(row.high?.avg ?? 0)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <span className="rounded-full bg-[#E8F4EB] px-2 py-0.5 text-[11px] font-bold text-[#1B5B3B]">
                        {Math.round(row.savings)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Averages are computed from the recorded sample prices in this prototype. They show direction and
          seasonality, not a live price feed.
        </p>
      </div>
    </>
  );
}