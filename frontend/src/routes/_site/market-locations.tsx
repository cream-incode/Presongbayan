import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Store } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import MarketCard from "@/components/markets/MarketCard";
import { usePrices } from "@/hooks/useCatalog";
import { publicPrices } from "@/lib/catalog";
import { CITIES, MARKETS, vendorsFrom } from "@/lib/markets";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_site/market-locations")({
  head: () => ({
    meta: [
      { title: "Market Locations — PresyongBayan" },
      {
        name: "description",
        content:
          "Find public markets covered by PresyongBayan with store hours, contact details and the vendors reporting prices there.",
      },
    ],
  }),
  component: MarketLocationsPage,
});

function MarketLocationsPage() {
  const { data: prices, isLoading } = usePrices();
  const [city, setCity] = useState("all");
  const [term, setTerm] = useState("");

  const records = useMemo(() => publicPrices(prices ?? []), [prices]);

  const cards = useMemo(() => {
    const vendors = vendorsFrom(records);
    const search = term.trim().toLowerCase();

    return MARKETS.filter((market) => city === "all" || market.city === city)
      .filter((market) => {
        if (!search) return true;
        return [market.name, market.city, market.address].some((value) =>
          value.toLowerCase().includes(search),
        );
      })
      .map((market) => {
        const marketVendors = vendors.filter((vendor) => vendor.market_name === market.name);
        const recordCount = records.filter((record) => record.market_name === market.name).length;
        return { market, vendors: marketVendors, recordCount };
      });
  }, [records, city, term]);

  const totalVendors = useMemo(() => vendorsFrom(records).length, [records]);

  return (
    <>
      <PageHeader
        eyebrow="Market directory"
        title="Every market we cover, with the details you need before you go."
        description="Store hours, contact numbers and the vendors submitting prices. Hours are the market's published schedule for this prototype and can change on holidays."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search a market or barangay"
              className="h-11 rounded-full bg-white pl-9"
              aria-label="Search markets"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["all", ...CITIES].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCity(option)}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  city === option
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                }`}
              >
                {option === "all" ? "All cities" : option}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-6">
          <p className="text-sm font-semibold">
            {isLoading ? "Loading markets…" : `${cards.length} markets`}
            {!isLoading && (
              <span className="font-normal text-muted-foreground">
                {" "}
                · {totalVendors} vendors · {records.length} price records
              </span>
            )}
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Illustrative sample data
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="h-80 animate-pulse rounded-2xl border border-border bg-secondary/60" />
            ))}
          </div>
        ) : cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
              <Store className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-lg font-bold">No market matches that search</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Try another city, or clear the search to see every covered market.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ market, vendors, recordCount }) => (
              <MarketCard key={market.name} market={market} vendors={vendors} recordCount={recordCount} />
            ))}
          </div>
        )}

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Contact numbers and hours are sample data entered for this academic prototype. Call the market
          administration to confirm holiday schedules.
        </p>
      </div>
    </>
  );
}