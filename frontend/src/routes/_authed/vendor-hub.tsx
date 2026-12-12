import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Save, Store } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { myPricesQuery, useProducts } from "@/hooks/useCatalog";
import { CITIES, MARKET_NAMES } from "@/lib/markets";
import { isoDaysAgo } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import QuickPriceTable from "@/components/vendor/QuickPriceTable";
import VendorGate from "@/components/vendor/VendorGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authed/vendor-hub")({
  head: () => ({
    meta: [
      { title: "Vendor Hub — PresyongBayan" },
      {
        name: "description",
        content: "Manage your store details and update the prices on your existing listings in one place.",
      },
    ],
  }),
  component: VendorHubPage,
});

function VendorHubPage() {
  return (
    <VendorGate>
      <VendorHub />
    </VendorGate>
  );
}

function VendorHub() {
  const { user, refresh } = useAuth();
  const queryClient = useQueryClient();
  const {
    data: products = [],
    isError: productsError,
    isFetching: productsFetching,
    refetch: refetchProducts,
  } = useProducts();
  const {
    data: records,
    isLoading,
    isError: recordsError,
    isFetching: recordsFetching,
    refetch: refetchRecords,
  } = useQuery({
    ...myPricesQuery(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });

  const [store, setStore] = useState({ business_name: "", market_name: "", city: "" });
  const [savingStore, setSavingStore] = useState(false);
  const [submittingId, setSubmittingId] = useState(null);

  useEffect(() => {
    if (!user) return;
    setStore({
      business_name: user.business_name ?? "",
      market_name: user.market_name ?? "",
      city: user.city ?? "",
    });
  }, [user]);

  /** Latest record per product — the row a vendor would update. */
  const rows = useMemo(() => {
    const seen = new Map();
    [...(records ?? [])]
      .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
      .forEach((record) => {
        if (seen.has(record.product_id)) return;
        const product = products.find((item) => item.id === record.product_id);
        seen.set(record.product_id, {
          product_id: record.product_id,
          product_name: record.product_name,
          category: record.category,
          emoji: product?.emoji ?? "",
          unit: record.unit,
          last_price: Number(record.price),
          status: record.status,
          last_updated: record.last_updated || record.created_date,
          market_name: record.market_name,
          city: record.city,
        });
      });
    return [...seen.values()].sort((a, b) => a.product_name.localeCompare(b.product_name));
  }, [records, products]);

  const updateStore = async (event) => {
    event.preventDefault();
    setSavingStore(true);
    try {
      await base44.auth.updateMe({
        business_name: store.business_name.trim(),
        market_name: store.market_name,
        city: store.city,
      });
      await refresh();
      toast.success("Store details updated");
    } catch {
      toast.error("Could not save your store details.");
    } finally {
      setSavingStore(false);
    }
  };

  const submitPrice = useMutation<void, Error, { product_id: string; product_name: string; category: string; vendor_name: string; market_name: string; city: string; price: number; unit: string; quantity_note: string; notes: string; status: string; last_updated: string; submitted_date: string; source: string }>({
    mutationFn: (payload) => base44.entities.PriceRecord.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prices"] });
      toast.success("Price submitted for review");
    },
    onError: () => toast.error("Could not submit that price."),
    onSettled: () => setSubmittingId(null),
  });

  const handleUpdate = (row, price) => {
    const marketName = store.market_name.trim();
    const submittedPrice = Number(price);
    const submittedUnit = String(row.unit ?? "").trim();

    if (!marketName) {
      toast.error("Add your market in the store details first");
      return;
    }
    if (!Number.isFinite(submittedPrice) || submittedPrice <= 0) {
      toast.error("Enter a valid price greater than zero");
      return;
    }
    if (!submittedUnit) {
      toast.error("A price unit is required for this product");
      return;
    }
    setSubmittingId(row.product_id);
    const today = isoDaysAgo(0);
    submitPrice.mutate({
      product_id: row.product_id,
      product_name: row.product_name,
      category: row.category,
      vendor_name: store.business_name || user?.full_name || user?.email || "Vendor",
      market_name: marketName,
      city: store.city,
      price: submittedPrice,
      unit: submittedUnit,
      quantity_note: "",
      notes: "Quick update from Vendor Hub",
      status: "pending",
      last_updated: today,
      submitted_date: today,
      source: "Vendor hub",
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Vendor hub"
        title={store.business_name || "Your store"}
        description="Keep your store details current and refresh the prices on what you already list. Every update still goes through review before buyers see it as verified."
        actions={
          <Link
            to="/vendor/submit"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Add a new product <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
          <form onSubmit={updateStore} className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold">Store details</h2>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Shown next to every price you submit.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <Label htmlFor="business_name" className="text-xs font-semibold text-muted-foreground">
                  Stall or business name
                </Label>
                <Input
                  id="business_name"
                  value={store.business_name}
                  onChange={(event) => setStore((prev) => ({ ...prev, business_name: event.target.value }))}
                  placeholder="Aling Nena Rice Dealer"
                  className="mt-1.5 h-11 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Market</Label>
                <select
                  value={store.market_name}
                  onChange={(event) => setStore((prev) => ({ ...prev, market_name: event.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm"
                >
                  <option value="">Choose a market</option>
                  {MARKET_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">City</Label>
                <select
                  value={store.city}
                  onChange={(event) => setStore((prev) => ({ ...prev, city: event.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm"
                >
                  <option value="">Choose a city</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" className="mt-4 w-full rounded-full" disabled={savingStore}>
              <Save className="mr-1.5 h-4 w-4" /> {savingStore ? "Saving…" : "Save store details"}
            </Button>

            <Link
              to="/vendor/history"
              className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:text-primary"
            >
              <ClipboardList className="h-3.5 w-3.5" /> Submission history
            </Link>
          </form>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-2 pb-4">
              <div>
                <h2 className="font-heading text-lg font-bold">Quick price update</h2>
                <p className="text-xs text-muted-foreground">
                  Change a price and submit it. The last verified figure stays visible until a reviewer approves
                  the update.
                </p>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {isLoading ? "Loading..." : !user?.id || recordsError ? "Unavailable" : `${rows.length} listings`}
              </p>
            </div>

            {isLoading ? (
              <div className="h-64 animate-pulse rounded-2xl border border-border bg-secondary/60" />
            ) : !user?.id ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <p className="font-medium text-foreground">Vendor account unavailable</p>
                <p className="mt-1 text-sm text-muted-foreground">Sign in with a vendor account to view your listings.</p>
              </div>
            ) : recordsError ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <p className="font-medium text-foreground">Your listings are unavailable</p>
                <p className="mt-1 text-sm text-muted-foreground">We couldn't load your submitted price records.</p>
                <button
                  type="button"
                  onClick={() => refetchRecords()}
                  disabled={recordsFetching}
                  className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground disabled:opacity-50"
                >
                  {recordsFetching ? "Retrying..." : "Retry"}
                </button>
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                  <Store className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h2 className="mt-5 text-lg font-bold">No listings yet</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Submit your first price and it will appear here for quick updates next time.
                </p>
                <Link
                  to="/vendor/submit"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  Submit a price
                </Link>
              </div>
            ) : (
              <QuickPriceTable rows={rows} onSubmit={handleUpdate} submittingId={submittingId} />
            )}

            {productsError && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3 text-sm">
                <p className="text-muted-foreground">Product details are unavailable. Your price records can still be viewed.</p>
                <button
                  type="button"
                  onClick={() => refetchProducts()}
                  disabled={productsFetching}
                  className="font-medium text-foreground underline underline-offset-4 disabled:opacity-50"
                >
                  {productsFetching ? "Retrying..." : "Retry product details"}
                </button>
              </div>
            )}
            <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
              Updates are saved as new price records marked Pending Review, so the earlier price keeps its own
              date and reliability state.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
