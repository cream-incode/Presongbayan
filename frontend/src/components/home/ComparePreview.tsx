import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { peso } from "@/lib/format";
import { HOME_SAMPLE_PRICES } from "@/lib/samplePrices";

export default function ComparePreview() {
  return (
    <section className="bg-[hsl(var(--ivory))] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Compare prices</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">
              Every vendor price, with the context that makes it usable.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <p className="text-[15px] leading-relaxed text-muted-foreground lg:pb-1">
              Search, filter by category or market, and sort by lowest price, highest price, or most recently
              updated. A price without a date and a reviewer means nothing — so they are always shown.
            </p>
          </Reveal>
        </div>

        <Reveal delay={100} className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-[0_30px_70px_-55px_rgba(23,76,56,0.6)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[hsl(var(--lime))]" />
                <p className="text-sm font-semibold text-foreground">Price comparison · 5 records</p>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Illustrative price data
              </p>
            </div>

            <div className="hidden md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-[hsl(var(--pale-sage))] text-[11px] uppercase tracking-[0.12em] text-emerald-900">
                    <th className="px-6 py-3 font-bold">Product</th>
                    <th className="px-6 py-3 font-bold">Market &amp; vendor</th>
                    <th className="px-6 py-3 font-bold">Price</th>
                    <th className="px-6 py-3 font-bold">Last updated</th>
                    <th className="px-6 py-3 font-bold">Reliability</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_SAMPLE_PRICES.map((row) => (
                    <tr
                      key={`${row.product}-${row.market}`}
                      className="border-b border-border/70 last:border-0 transition-colors hover:bg-[hsl(var(--ivory))]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-base">
                            {row.emoji}
                          </span>
                          <span className="font-semibold text-foreground">{row.product}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-foreground">{row.market}</p>
                        <p className="text-xs text-muted-foreground">{row.vendor}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-heading text-base font-bold text-primary">{peso(row.price)}</p>
                        <p className="text-xs text-muted-foreground">{row.unit}</p>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{row.updated}</td>
                      <td className="px-6 py-4">
                        <ReliabilityBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {HOME_SAMPLE_PRICES.map((row) => (
                <div key={`${row.product}-${row.market}-m`} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-base">
                        {row.emoji}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{row.product}</p>
                        <p className="text-xs text-muted-foreground">{row.market}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-sm font-bold text-primary">{peso(row.price)}</p>
                      <p className="text-[11px] text-muted-foreground">{row.unit}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <ReliabilityBadge status={row.status} />
                    <p className="text-[11px] text-muted-foreground">{row.updated}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-border bg-[hsl(var(--ivory))] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-muted-foreground">
                Prices shown are illustrative records and may not reflect current market prices.
              </p>
              <Link
                to="/compare"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-primary"
              >
                Open the full comparison
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}