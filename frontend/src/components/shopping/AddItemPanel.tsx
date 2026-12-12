import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { pricesFor, publicPrices } from "@/lib/catalog";
import { addToShoppingList } from "@/lib/shopping";
import { peso } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AddItemPanel({ userId, onAdded }) {
  const { data: products, isLoading: productsLoading, isError: productsError, refetch: refetchProducts } = useProducts();
  const { data: prices, isLoading: pricesLoading, isError: pricesError, refetch: refetchPrices } = usePrices();
  const [productId, setProductId] = useState("");
  const [recordId, setRecordId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [busy, setBusy] = useState(false);

  const product = (products ?? []).find((item) => item.id === productId) || null;
  const options = useMemo(
    () => (product ? pricesFor(publicPrices(prices ?? []), product.id) : []),
    [product, prices],
  );
  const record = options.find((item) => item.id === recordId) || null;
  const quantityValue = Number(quantity);
  const validQuantity = Number.isFinite(quantityValue) && quantityValue >= 0.25;

  const handleAdd = async () => {
    if (!product || !record) return;
    if (!validQuantity) {
      toast.error('Enter a quantity of at least 0.25.');
      return;
    }
    const qty = quantityValue;
    setBusy(true);
    try {
      await addToShoppingList({ userId, product, record, quantity: qty });
      toast.success(`${product.name} added to your list`);
      setQuantity("1");
      onAdded?.();
    } catch {
      toast.error("Could not add that item. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-white p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">Add an item</p>
      {(productsError || pricesError) && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Could not load products or market prices. <button type="button" className="ml-1 font-semibold underline" onClick={() => { void refetchProducts(); void refetchPrices(); }}>Try again</button>
        </div>
      )}
      {(productsLoading || pricesLoading) && <p className="mt-3 text-xs text-muted-foreground">Loading products and market prices...</p>}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Select
          value={productId}
          onValueChange={(value) => {
            setProductId(value);
            setRecordId("");
          }}
        >
          <SelectTrigger className="h-10 rounded-xl bg-white text-sm" disabled={productsLoading || productsError}>
            <SelectValue placeholder="Choose a product" />
          </SelectTrigger>
          <SelectContent>
            {(products ?? []).map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={record?.id ?? ""} onValueChange={setRecordId} disabled={!product || pricesLoading || pricesError}>
          <SelectTrigger className="h-10 rounded-xl bg-white text-sm">
            <SelectValue placeholder={product ? "Choose a vendor price" : "Pick a product first"} />
          </SelectTrigger>
          <SelectContent>
            {options.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {`${item.vendor_name} · ${peso(item.price)} ${item.unit}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0.25"
            step="0.25"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-label="Quantity"
            className="h-10 rounded-xl bg-white text-sm"
          />
          <span className="shrink-0 text-xs text-muted-foreground">{record?.unit ?? product?.unit ?? ""}</span>
        </div>

        <Button className="h-10 rounded-xl" onClick={handleAdd} disabled={!product || !record || !validQuantity || busy || productsError || pricesError || productsLoading || pricesLoading}>
          <Plus className="mr-1.5 h-4 w-4" /> {busy ? "Adding…" : "Add to list"}
        </Button>
      </div>
      {product && options.length === 0 && (
        <p className="mt-3 text-xs text-[#8E3B31]">
          No non-rejected price records are currently listed for this product.
        </p>
      )}
    </div>
  );
}
