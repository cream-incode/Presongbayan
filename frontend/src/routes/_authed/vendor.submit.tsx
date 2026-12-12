import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Info } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useProducts } from "@/hooks/useCatalog";
import { isoDaysAgo } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import VendorGate from "@/components/vendor/VendorGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authed/vendor/submit")({
  head: () => ({
    meta: [
      { title: "Submit a Price — PresyongBayan" },
      { name: "description", content: "Submit a market price for review by a PresyongBayan administrator." },
    ],
  }),
  component: SubmitPricePage,
});

function SubmitPricePage() {
  return (
    <VendorGate>
      <SubmitPriceForm />
    </VendorGate>
  );
}

function SubmitPriceForm() {
  const { user } = useAuth();
  const {
    data: products,
    isLoading: productsLoading,
    isError: productsError,
    isFetching: productsFetching,
    refetch: refetchProducts,
  } = useProducts();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState<{ product_name: string; market_name: string } | null>(null);
  const [form, setForm] = useState({
    productId: "",
    price: "",
    unit: "",
    market: user?.market_name || "",
    city: user?.city || "",
    notes: "",
    date: isoDaysAgo(0),
  });

  const product = (products ?? []).find((item) => item.id === form.productId) || null;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = useMutation<void, Error, { product_id: string; product_name: string; category: string; vendor_name: string; market_name: string; city: string; price: number; unit: string; quantity_note: string; notes: string; status: string; last_updated: string; submitted_date: string; source: string }>({
    mutationFn: (payload) => base44.entities.PriceRecord.create(payload),
    onSuccess: (_record, payload) => {
      queryClient.invalidateQueries({ queryKey: ["prices"] });
      setSubmitted({ product_name: payload.product_name, market_name: payload.market_name });
      toast.success("Price submitted for review");
    },
    onError: () => toast.error("Could not submit that price. Please try again."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!product) {
      toast.error("Choose a product first");
      return;
    }
    const submittedPrice = Number(form.price);
    const submittedMarket = form.market.trim();
    const submittedUnit = (form.unit || product.unit || "").trim();

    if (form.price.trim() === "" || !Number.isFinite(submittedPrice) || submittedPrice <= 0) {
      toast.error("Enter a valid price greater than zero");
      return;
    }
    if (!submittedMarket) {
      toast.error("Enter your market");
      return;
    }
    if (!submittedUnit) {
      toast.error("Enter the price unit");
      return;
    }
    submit.mutate({
      product_id: product.id,
      product_name: product.name,
      category: product.category,
      vendor_name: user?.business_name || user?.full_name || user?.email || "Vendor",
      market_name: submittedMarket,
      city: form.city,
      price: submittedPrice,
      unit: submittedUnit,
      quantity_note: "",
      notes: form.notes,
      status: "pending",
      last_updated: form.date,
      submitted_date: form.date,
      source: "Vendor submission",
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Vendor workspace"
        title="Submit a market price"
        description="Tell us the product, the exact unit and the price you are selling at today. An administrator reviews every submission before it is shown as verified."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
            {submitted ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F4EB] text-[#1B5B3B]">
                  <CheckCircle2 className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <h2 className="mt-5 text-xl font-bold">Submitted for review</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {submitted.product_name} at {submitted.market_name} is now marked{" "}
                  <span className="font-semibold text-foreground">Pending Review</span>. You can follow its
                  status in your submission history.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                  <Button asChild className="rounded-full">
                    <Link to="/vendor/history">View submission history</Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      setSubmitted(null);
                      setForm((prev) => ({ ...prev, price: "", notes: "" }));
                    }}
                  >
                    Submit another price
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground">Product</Label>
                  {productsLoading ? (
                    <p className="mt-1.5 text-xs text-muted-foreground">Loading products...</p>
                  ) : productsError ? (
                    <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-destructive/20 p-3">
                      <p className="text-xs text-muted-foreground">Products could not be loaded.</p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        disabled={productsFetching}
                        onClick={() => void refetchProducts()}
                      >
                        {productsFetching ? "Retrying..." : "Try again"}
                      </Button>
                    </div>
                  ) : !products?.length ? (
                    <p className="mt-1.5 text-xs text-muted-foreground">No products are currently available.</p>
                  ) : null}
                  <Select
                    value={form.productId}
                    onValueChange={(value) => {
                      const next = (products ?? []).find((item) => item.id === value);
                      setForm((prev) => ({ ...prev, productId: value, unit: next?.unit ?? prev.unit }));
                    }}
                  >
                    <SelectTrigger
                      className="mt-1.5 h-11 rounded-xl"
                      disabled={productsLoading || productsError || !products?.length}
                    >
                      <SelectValue placeholder="Choose a product" />
                    </SelectTrigger>
                    <SelectContent>
                      {(products ?? []).map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.emoji} {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="price" className="text-xs font-semibold text-muted-foreground">
                      Price (₱)
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.25"
                      value={form.price}
                      onChange={(event) => update("price", event.target.value)}
                      placeholder="52.00"
                      className="mt-1.5 h-11 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit" className="text-xs font-semibold text-muted-foreground">
                      Unit and quantity
                    </Label>
                    <Input
                      id="unit"
                      value={form.unit}
                      onChange={(event) => update("unit", event.target.value)}
                      placeholder="per kg"
                      className="mt-1.5 h-11 rounded-xl"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="market" className="text-xs font-semibold text-muted-foreground">
                      Market or store
                    </Label>
                    <Input
                      id="market"
                      value={form.market}
                      onChange={(event) => update("market", event.target.value)}
                      placeholder="Baclaran Public Market"
                      className="mt-1.5 h-11 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="city" className="text-xs font-semibold text-muted-foreground">
                      City
                    </Label>
                    <Input
                      id="city"
                      value={form.city}
                      onChange={(event) => update("city", event.target.value)}
                      placeholder="Pasay City"
                      className="mt-1.5 h-11 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="date" className="text-xs font-semibold text-muted-foreground">
                    Price observed on
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={form.date}
                    onChange={(event) => update("date", event.target.value)}
                    className="mt-1.5 h-11 rounded-xl"
                  />
                </div>

                <div>
                  <Label htmlFor="notes" className="text-xs font-semibold text-muted-foreground">
                    Notes for the reviewer (optional)
                  </Label>
                  <Textarea
                    id="notes"
                    value={form.notes}
                    onChange={(event) => update("notes", event.target.value)}
                    placeholder="e.g. price is for a 25 kg sack repacked per kilo"
                    className="mt-1.5 min-h-[80px] rounded-xl text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full"
                  disabled={submit.isPending || productsLoading || productsError || !products?.length}
                >
                  {submit.isPending ? "Submitting…" : "Submit price for review"}
                </Button>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-5">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-emerald-800" />
                <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
                  How review works
                </p>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-primary/80">
                <li>1. Your submission starts as Pending Review.</li>
                <li>2. An administrator checks the product, unit and market.</li>
                <li>3. Approved prices become Verified; corrections are flagged Needs Update.</li>
                <li>4. Rejected submissions stay in your history with the reviewer&apos;s note.</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
                Unit guidance
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
                <li>• Rice, meat, fish and vegetables: per kilo (kg).</li>
                <li>• Eggs: per piece (pc).</li>
                <li>• Cooking oil, vinegar, soy sauce: per litre (L).</li>
                <li>• Bundled greens: per bundle.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}