import { Link, useParams } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import AddToListButton from "@/components/compare/AddToListButton";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { CATEGORY_LABELS, cheapest, isComparablePrice, priceGroups, priceRange, pricesFor, publicPrices, uniqueVendorCount } from "@/lib/catalog";
import { peso, shortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/compare/$productId")({
  head: () => ({
    meta: [
      { title: "Product prices — PresyongBayan" },
      {
        name: "description",
        content:
          "Every vendor price for this product, with unit, market, last update date and price reliability state.",
      },
    ],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = useParams();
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

  const product = (products ?? []).find((item) => item.id === productId);
  const records = product ? pricesFor(publicPrices(prices ?? []), product.id) : [];
  const low = cheapest(records);
  const groups = priceGroups(records);
  const range = priceRange(records);
  const vendorCount = uniqueVendorCount(records);

  const loading = loadingProducts || loadingPrices;
  const queryError = productsError || pricesError;

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-10 w-40 animate-pulse rounded-lg bg-secondary" />
        <div className="mt-8 h-36 animate-pulse rounded-2xl bg-secondary/70" />
        <div className="mt-4 h-64 animate-pulse rounded-2xl bg-secondary/50" />
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold">Product prices could not be loaded</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Check your connection and try again.
        </p>
        <Button
          className="mt-6 rounded-full"
          onClick={() => { void Promise.all([refetchProducts(), refetchPrices()]); }}
        >
          Retry
        </Button>
        <div>
          <Link
            to="/compare"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to comparison
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This product is not in the catalogue, or it was removed.
        </p>
        <Link
          to="/compare"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to comparison
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        to="/compare"
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All products
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[hsl(var(--pale-sage))] text-3xl">
              {product.emoji || "🛒"}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                {CATEGORY_LABELS[product.category] ?? product.category}
              </p>
              <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                {product.name}
              </h1>
              {product.name_fil && <p className="text-sm italic text-muted-foreground">{product.name_fil}</p>}
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[hsl(var(--ivory))] p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Standard unit
              </dt>
              <dd className="mt-1 text-sm font-semibold">{product.unit}</dd>
            </div>
            <div className="rounded-xl bg-[hsl(var(--ivory))] p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {low ? "Lowest comparable price" : "Price comparison"}
              </dt>
              <dd className="mt-1 text-sm font-semibold">{low ? peso(low.price) : "—"}</dd>
            </div>
            <div className="rounded-xl bg-[hsl(var(--ivory))] p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Range</dt>
              <dd className="mt-1 text-sm font-semibold">
                {range ? `${peso(range.min)} - ${peso(range.max)}` : groups.length > 1 ? "Compare by unit" : "Unavailable"}
              </dd>
            </div>
            <div className="rounded-xl bg-[hsl(var(--ivory))] p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Vendors
              </dt>
              <dd className="mt-1 text-sm font-semibold">{vendorCount}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-emerald-800" />
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
              Why reliability matters here
            </p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-primary/80">
            The lowest number here is not automatically the best buy. Check the date and the state: an
            Outdated or Unverified record may be cheaper but less certain.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["verified", "pending", "unverified", "needs_update", "outdated"].map((state) => (
              <ReliabilityBadge key={state} status={state} />
            ))}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
          <h2 className="text-lg font-bold">Vendor prices</h2>
          <p className="text-xs text-muted-foreground">Grouped by unit; prices are ordered lowest first within each unit.</p>
        </div>

        {records.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold">No public price records yet for this product</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              There are currently no non-rejected price records listed for this product.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-white">
            <div className="hidden md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-[hsl(var(--pale-sage))] text-[10px] uppercase tracking-[0.12em] text-emerald-900">
                    <th className="px-5 py-3 font-bold">Vendor &amp; market</th>
                    <th className="px-5 py-3 font-bold">Price</th>
                    <th className="px-5 py-3 font-bold">Unit</th>
                    <th className="px-5 py-3 font-bold">Last updated</th>
                    <th className="px-5 py-3 font-bold">Reliability</th>
                    <th className="px-5 py-3 font-bold text-right">List</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b border-border/70 last:border-0">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">{record.vendor_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {record.market_name}
                          {record.city ? ` · ${record.city}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-heading text-base font-extrabold text-primary">{isComparablePrice(record) ? peso(record.price) : "Price unavailable"}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{record.unit || "Unit not stated"}</td>
                      <td className="px-5 py-4 text-muted-foreground">{shortDate(record.last_updated)}</td>
                      <td className="px-5 py-4">
                        <ReliabilityBadge status={record.status} lastUpdated={record.last_updated} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isComparablePrice(record) ? <AddToListButton product={product} record={record} /> : <span className="text-xs text-muted-foreground">Not comparable</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {records.map((record) => (
                <div key={record.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{record.vendor_name}</p>
                      <p className="text-xs text-muted-foreground">{record.market_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-base font-extrabold text-primary">{isComparablePrice(record) ? peso(record.price) : "Price unavailable"}</p>
                      <p className="text-[11px] text-muted-foreground">{record.unit || "Unit not stated"}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <ReliabilityBadge status={record.status} lastUpdated={record.last_updated} />
                      <span className="text-[11px] text-muted-foreground">
                        Updated {shortDate(record.last_updated)}
                      </span>
                    </div>
                    {isComparablePrice(record) ? <AddToListButton product={product} record={record} /> : <span className="text-xs text-muted-foreground">Not comparable</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {records.slice(0, 3).map((record) => (
          <div key={`${record.id}-provenance`} className="rounded-2xl border border-border bg-white p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
              Record provenance
            </p>
            <p className="mt-2 text-sm font-semibold text-foreground">{record.vendor_name}</p>
            <dl className="mt-3 space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between gap-3">
                <dt>Submitted</dt>
                <dd className="font-medium text-foreground">{shortDate(record.submitted_date)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Source</dt>
                <dd className="font-medium text-foreground">{record.source || "Vendor submission"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Reviewed by</dt>
                <dd className="font-medium text-foreground">{record.reviewed_by || "Not yet reviewed"}</dd>
              </div>
            </dl>
            {record.review_note && (
              <p className="mt-3 rounded-lg bg-[hsl(var(--ivory))] p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                “{record.review_note}”
              </p>
            )}
          </div>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-5">
        <p className="max-w-lg text-sm text-muted-foreground">
          Are you a vendor at one of these markets? Submit your own price and keep this record current.
        </p>
        <Link
          to="/vendor/submit"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[hsl(var(--forest-deep))]"
        >
          Submit a price <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}