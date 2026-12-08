import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TrendingDown, TrendingUp } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import TrendChart from "@/components/charts/TrendChart";
import { usePriceHistory } from "@/hooks/useCommunity";
import { useProducts } from "@/hooks/useCatalog";
import { peso } from "@/lib/format";
import { CITIES } from "@/lib/markets";
import {
  bestPeriod,
  changePct,
  percent,
  seriesFor,
  spreadPct,
  trackedProducts,
} from "@/lib/trends";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_site/price-trends")({
  head: () => ({
    meta: [
      { title: "Price Trends — PresyongBayan" },
      {
        name: "description",
        content:
          "Monthly average, lowest and highest prices for essential Philippine market commodities, with the best month to buy each one.",
      },
    ],
  }),
  component: PriceTrendsPage,
});

function PriceTrendsPage() {
  const { data: history = [], isLoading: loadingHistory } = usePriceHistory();
  const { data: products = [], isLoading: loadingProducts } = useProducts();
  const [productId, setProductId] = useState("");
  const [city, setCity] = useState("all");

  const tracked = useMemo(() => trackedProducts(products, history), [products, history]);
  const activeId = productId || tracked[0]?.id || "";
  const product = tracked.find((item) => item.id === activeId) || null;

  const series = useMemo(() => seriesFor(history, activeId, city), [history, activeId, city]);
  const change = changePct(series);
  const best = bestPeriod(series);
  const latest = series[series.length - 1] || null;
  const spread = spreadPct(series);
  const loading = loadingHistory || loadingProducts;

  const rankings = useMemo(
    () =>
      tracked
        .map((item) => {
          const rows = seriesFor(history, item.id, city);
          return {
            id: item.id,
            name: item.name,
            emoji: item.emoji,
            unit: item.unit,
            change: changePct(rows),
            latest: rows[rows.length - 1]?.avg ?? null,
          };
        })
        .sort((a, b) => a.change - b.change),
    [tracked, history, city],
  );

  return (
    <>
      <PageHeader
        eyebrow="Price analytics"
        title="See how a staple price moves before you buy."
        description="Eight essential commodities, averaged per month from recorded market prices. Use it to spot the months when a kilo costs the least."
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={activeId} onValueChange={setProductId}>
            <SelectTrigger className="h-11 w-full rounded-full bg-white sm:w-64">
              <SelectValue placeholder="Choose a product" />
            </SelectTrigger>
            <SelectContent>
              {tracked.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.emoji} {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="h-11 w-full rounded-full bg-white sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cities</SelectItem>
              {CITIES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-secondary/60" />
        ) : !product || series.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-bold">No history for that selection yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Trend data covers rice, chicken, pork, eggs, galunggong, tomatoes, onions and cooking oil across
              three cities.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Latest average"
                value={latest ? peso(latest.avg) : "—"}
                hint={`${latest?.label ?? ""} · ${product.unit}`}
                icon={TrendingUp}
              />
              <StatCard
                label="Change in window"
                value={percent(change)}
                hint={`Across ${series.length} months`}
                icon={change >= 0 ? TrendingUp : TrendingDown}
                accent={change >= 0 ? "text-[#8E3B31]" : "text-emerald-700"}
              />
              <StatCard
                label="Best month to buy"
                value={best?.label ?? "—"}
                hint={best ? `Average ${peso(best.avg)}` : ""}
                icon={TrendingDown}
                accent="text-emerald-700"
              />
              <StatCard
                label="Swing across months"
                value={`${Math.round(spread)}%`}
                hint="Gap between the cheapest and dearest month"
                icon={TrendingUp}
                accent="text-[#855A18]"
              />
            </div>

            <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-bold">
                    {product.emoji} {product.name} · {city === "all" ? "All cities" : city}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Average, lowest and highest recorded price per month ({product.unit})
                  </p>
                </div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Sample historical data
                </p>
              </div>
              <div className="mt-5">
                <TrendChart
                  data={series}
                  height={320}
                  showLegend
                  series={[
                    { key: "avg", label: "Average", color: "#174C38" },
                    { key: "min", label: "Lowest", color: "#4F8A6B" },
                    { key: "max", label: "Highest", color: "#C08A2E" },
                  ]}
                />
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
              <div className="rounded-2xl border border-border bg-white">
                <div className="border-b border-border px-5 py-3.5">
                  <p className="text-sm font-bold">Month by month</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                        <th className="px-5 py-2.5 font-bold">Month</th>
                        <th className="px-5 py-2.5 text-right font-bold">Lowest</th>
                        <th className="px-5 py-2.5 text-right font-bold">Average</th>
                        <th className="px-5 py-2.5 text-right font-bold">Highest</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {series.map((row) => (
                        <tr key={row.period} className={best?.period === row.period ? "bg-[#E8F4EB]/60" : ""}>
                          <td className="px-5 py-2.5 font-semibold">{row.label}</td>
                          <td className="px-5 py-2.5 text-right text-muted-foreground">{peso(row.min)}</td>
                          <td className="px-5 py-2.5 text-right font-bold text-primary">{peso(row.avg)}</td>
                          <td className="px-5 py-2.5 text-right text-muted-foreground">{peso(row.max)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white">
                <div className="border-b border-border px-5 py-3.5">
                  <p className="text-sm font-bold">Where prices moved most</p>
                  <p className="text-[11px] text-muted-foreground">Change from the first to the latest month</p>
                </div>
                <ul className="divide-y divide-border">
                  {rankings.map((row) => (
                    <li key={row.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                      <span className="min-w-0 truncate text-sm font-semibold">
                        {row.emoji} {row.name}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="text-xs text-muted-foreground">{row.latest ? peso(row.latest) : "—"}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            row.change > 0 ? "bg-[#FBEDEA] text-[#8E3B31]" : "bg-[#E8F4EB] text-[#1B5B3B]"
                          }`}
                        >
                          {percent(row.change)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Monthly averages are computed from the recorded sample prices in this prototype, not from a live
              government price feed. Use the pattern as a guide, then confirm with your own market.
            </p>
          </div>
        )}
      </div>
    </>
  );
}