import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { BellPlus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CITIES } from "@/lib/markets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PriceAlertInput = { product_id: string; product_name: string; emoji: string; unit: string; target_price: number; city: string; market_name: string; active: boolean }

export default function PriceAlertForm({ products = [], onCreated, isSignedIn, onSignIn = undefined }) {
  const [form, setForm] = useState({ productId: "", target_price: "", city: "all" });
  const [error, setError] = useState("");

  const product = products.find((item) => item.id === form.productId) || null;

  const create = useMutation<void, Error, PriceAlertInput>({
    mutationFn: (payload) => base44.entities.PriceAlert.create(payload),
    onSuccess: () => {
      toast.success("Price alert created");
      setForm({ productId: "", target_price: "", city: "all" });
      setError("");
      onCreated?.();
    },
    onError: () => toast.error("Could not create that alert. Please try again."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isSignedIn) {
      onSignIn?.();
      return;
    }
    if (!product) {
      setError("Choose the product you want to watch.");
      return;
    }
    if (!Number(form.target_price)) {
      setError("Enter a target price greater than zero.");
      return;
    }
    create.mutate({
      product_id: product.id,
      product_name: product.name,
      emoji: product.emoji ?? "",
      unit: product.unit,
      target_price: Number(form.target_price),
      city: form.city === "all" ? "" : form.city,
      market_name: "",
      active: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold">Set a price alert</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        We check the price records every time you open this page and flag the alert once your target is met.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <Label className="text-xs font-semibold text-muted-foreground">Product</Label>
          <Select value={form.productId} onValueChange={(value) => setForm((prev) => ({ ...prev, productId: value }))}>
            <SelectTrigger className="mt-1.5 h-11 rounded-xl">
              <SelectValue placeholder="Choose a product" />
            </SelectTrigger>
            <SelectContent>
              {products.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.emoji} {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="target_price" className="text-xs font-semibold text-muted-foreground">
              Target price (₱ {product ? product.unit : "per unit"})
            </Label>
            <Input
              id="target_price"
              type="number"
              min="0"
              step="0.25"
              value={form.target_price}
              onChange={(event) => setForm((prev) => ({ ...prev, target_price: event.target.value }))}
              placeholder="48"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-muted-foreground">Near</Label>
            <Select value={form.city} onValueChange={(value) => setForm((prev) => ({ ...prev, city: value }))}>
              <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any city</SelectItem>
                {CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && <p className="text-[11px] font-semibold text-destructive">{error}</p>}

        <Button type="submit" className="w-full rounded-full" disabled={create.isPending}>
          <BellPlus className="mr-1.5 h-4 w-4" /> {create.isPending ? "Creating…" : "Create alert"}
        </Button>
      </div>
    </form>
  );
}