import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import CompareFilters from "@/components/compare/CompareFilters";
import ProductResultCard from "@/components/compare/ProductResultCard";
import ReliabilityLegend from "@/components/compare/ReliabilityLegend";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { cheapest, highestComparablePrice, marketsOf, mostRecent, pricesFor, publicPrices } from "@/lib/catalog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/compare/")({
  head: () => ({
    meta: [
      { title: "Compare Prices — PresyongBayan" },
      {
        name: "description",
        content:
          "Compare local Philippine market prices for rice, meat, fish, vegetables and pantry staples, with the reliability state and last update of every record.",
      },
    ],
  }),
  component: ComparePage,
});

const DEFAULTS = { query: "", category: "all", market: "all", status: "all", sort: "lowest" };

function ComparePage() {
  const [filters, setFilters] = useState(DEFAULTS);
  const {
    data: products,
    isLoading: loadingProducts,
    isError: productsError,
    refetch: refetchProducts,
  } = useProducts();
  const {
    data: prices,
    isLoading: loadingPrices,
    isError: pricesError,
    refetch: refetchPrices,
  } = usePrices();

  const visiblePrices = useMemo(() => publicPrices(prices ?? []), [prices]);
  const markets = useMemo(() => marketsOf(visiblePrices), [visiblePrices]);

  const rows = useMemo(() => {
    if (!products) return [];
    const term = filters.query.trim().toLowerCase();

    return products
      .map((product) => {
        const all = pricesFor(visiblePrices, product.id);
        const records = all.filter(
          (record) =>
            (filters.market === "all" || record.market_name === filters.market) &&
            (filters.status === "all" || record.status === filters.status),
        );
        return { product, records };
      })
      .filter((row) => row.records.length > 0)
      .filter((row) => {
        if (filters.category !== "all" && row.product.category !== filters.category) return false;
        if (!term) return true;
        return [row.product.name, row.product.name_fil, row.product.category, row.records
          .map((record) => `${record.vendor_name} ${record.market_name}`)
          .join(" ")]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));
      })
      .sort((a, b) => {
        if (filters.sort === "name") return a.product.name.localeCompare(b.product.name);
        if (filters.sort === "recent") {
          const aDate = mostRecent(a.records)?.last_updated ?? "";
          const bDate = mostRecent(b.records)?.last_updated ?? "";
          return new Date(bDate).getTime() - new Date(aDate).getTime();
        }
        const aPrice =
          filters.sort === "highest"
            ? highestComparablePrice(a.records)
            : cheapest(a.records);
        const bPrice =
          filters.sort === "highest"
            ? highestComparablePrice(b.records)
            : cheapest(b.records);

        if (!aPrice && !bPrice) return a.product.name.localeCompare(b.product.name);
        if (!aPrice) return 1;
        if (!bPrice) return -1;

        return filters.sort === "highest"
          ? Number(bPrice.price) - Number(aPrice.price)
          : Number(aPrice.price) - Number(bPrice.price);
      });
  }, [products, visiblePrices, filters]);

  const recordCount = rows.reduce((sum, row) => sum + row.records.length, 0);
  const loading = loadingProducts || loadingPrices;
  const queryError = productsError || pricesError;

  return (
    <>
      <PageHeader
        eyebrow="Price comparison"
        title="Compare market prices with the evidence attached."
        description="Search a staple, filter by category, market or reliability state, and sort the way you shop. Every row carries its vendor, unit and last update date."
      >
        <CompareFilters
          query={filters.query}
          onQueryChange={(value) => setFilters((prev) => ({ ...prev, query: value }))}
          category={filters.category}
          onCategoryChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
          market={filters.market}
          onMarketChange={(value) => setFilters((prev) => ({ ...prev, market: value }))}
          status={filters.status}
          onStatusChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          sort={filters.sort}
          onSortChange={(value) => setFilters((prev) => ({ ...prev, sort: value }))}
          markets={markets}
          onReset={() => setFilters(DEFAULTS)}
        />
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5">
              <p className="text-sm font-semibold text-foreground">
                {loading ? "Loading price records…" : `${rows.length} products`}
                {!loading && (
                  <span className="font-normal text-muted-foreground"> · {recordCount} price records</span>
                )}
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Price records
              </p>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3, 4, 5].map((key) => (
                  <div key={key} className="h-56 animate-pulse rounded-2xl border border-border bg-secondary/60" />
                ))}
              </div>
            ) : queryError ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <h2 className="text-lg font-bold">Price records could not be loaded</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                  Check your connection and try again.
                </p>
                <Button
                  className="mt-6 rounded-full"
                  onClick={() => {
                    void Promise.all([refetchProducts(), refetchPrices()]);
                  }}
                >
                  Retry
                </Button>
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                  <PackageSearch className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h2 className="mt-5 text-lg font-bold">No prices match those filters</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Try a different product, market or reliability state. Records flagged Outdated still appear
                  here, so nothing is hidden from you.
                </p>
                <Button className="mt-6 rounded-full" onClick={() => setFilters(DEFAULTS)}>
                  Reset filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {rows.map((row) => (
                  <ProductResultCard key={row.product.id} product={row.product} records={row.records} />
                ))}
              </div>
            )}

            <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
              Prices shown may not reflect current market prices. Always confirm the price and unit
              directly with the vendor.
            </p>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <ReliabilityLegend />
          </aside>
        </div>
      </div>
    </>
  );
}
