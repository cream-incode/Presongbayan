import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Search, Store } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { usePrices } from "@/hooks/useCatalog";
import { publicPrices } from "@/lib/catalog";
import { CITIES, marketByName as findMarket, vendorsFrom } from "@/lib/markets";
import { peso, shortDate } from "@/lib/format";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_site/vendor-search")({
  head: () => ({
    meta: [
      { title: "Vendor Search — PresyongBayan" },
      {
        name: "description",
        content:
          "Look up a market vendor, see their current price listings and where their stall is located.",
      },
    ],
  }),
  component: VendorSearchPage,
});

function VendorSearchPage() {
  const { data: prices, isLoading } = usePrices();
  const [term, setTerm] = useState("");
  const [city, setCity] = useState("all");

  const vendors = useMemo(() => vendorsFrom(publicPrices(prices ?? [])), [prices]);

  const results = useMemo(() => {
    const search = term.trim().toLowerCase();
    return vendors
      .filter((vendor) => city === "all" || vendor.city === city)
      .filter((vendor) => {
        if (!search) return true;
        const haystack = [
          vendor.name,
          vendor.market_name,
          vendor.city,
          ...vendor.listings.map((listing) => listing.product_name),
        ];
        return haystack.filter(Boolean).some((value) => value.toLowerCase().includes(search));
      })
      .sort((a, b) => b.listings.length - a.listings.length);
  }, [vendors, term, city]);

  return (
    <>
      <PageHeader
        eyebrow="Vendor directory"
        title="Find a vendor, see what they are charging today."
        description="Every vendor with a recorded price, their market, and the listings attached to their stall. Prices keep the reliability state they were submitted with."
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search a vendor, market or product"
              className="h-11 rounded-full bg-white pl-9"
              aria-label="Search vendors"
            />
          </div>
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="h-11 rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground sm:w-48"
            aria-label="Filter by city"
          >
            <option value="all">All cities</option>
            {CITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="pb-6 text-sm font-semibold">
          {isLoading ? "Loading vendors…" : `${results.length} vendors`}
          {!isLoading && (
            <span className="font-normal text-muted-foreground"> · {vendors.length} in the directory</span>
          )}
        </p>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="h-64 animate-pulse rounded-2xl border border-border bg-secondary/60" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
              <Store className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-lg font-bold">No vendor matches that search</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Try a product name like tomatoes, or clear the city filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {results.map((vendor) => {
              const market = findMarket(vendor.market_name);
              return (
                <article key={`${vendor.name}-${vendor.market_name}`} className="rounded-2xl border border-border bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold">{vendor.name}</h3>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" /> {vendor.market_name}
                        {vendor.city ? ` · ${vendor.city}` : ""}
                      </p>
                      {market && (
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <Phone className="h-3 w-3" /> Market admin {market.contact}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-[hsl(var(--pale-sage))] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-primary">
                      {vendor.listings.length} listings
                    </span>
                  </div>

                  <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
                    {vendor.listings
                      .slice()
                      .sort((a, b) => a.product_name.localeCompare(b.product_name))
                      .map((listing) => (
                        <li key={listing.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{listing.product_name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {listing.unit} · {shortDate(listing.last_updated)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-primary">{peso(listing.price)}</span>
                            <ReliabilityBadge status={listing.status} />
                          </div>
                        </li>
                      ))}
                  </ul>

                  {market && (
                    <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                      {market.address} · {market.weekday_hours}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Vendors appear here once they have a recorded price. Contact details are for the market
          administration; stalls may not have individual phone numbers.
        </p>
      </div>
    </>
  );
}