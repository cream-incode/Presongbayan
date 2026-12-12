import { useState } from "react";
import { Save } from "lucide-react";
import { peso, shortDate } from "@/lib/format";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * One row per product the vendor already lists. Editing the price submits a new
 * price record for review, so nothing changes publicly until a reviewer approves it.
 */
export default function QuickPriceTable({ rows = [], onSubmit, submittingId }) {
  const [draft, setDraft] = useState({});

  const valueFor = (row) => draft[row.product_id] ?? row.last_price ?? "";
  const isValidPrice = (value) =>
    String(value).trim() !== "" && Number.isFinite(Number(value)) && Number(value) > 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white">
      <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr_auto] gap-3 border-b border-border bg-[hsl(var(--ivory))] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground md:grid">
        <span>Product</span>
        <span>Current listing</span>
        <span>Status</span>
        <span>New price</span>
        <span className="text-right">Action</span>
      </div>

      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div
            key={row.product_id}
            className="grid gap-3 px-5 py-4 md:grid-cols-[1.6fr_1fr_1fr_1fr_auto] md:items-center"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {row.emoji} {row.product_name}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {row.unit} · updated {shortDate(row.last_updated)}
              </p>
            </div>

            <p className="text-sm font-bold text-primary md:text-left">{peso(row.last_price)}</p>

            <div>
              <ReliabilityBadge status={row.status} />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">₱</span>
              <Input
                type="number"
                min="0.01"
                step="0.25"
                required
                aria-invalid={!isValidPrice(valueFor(row))}
                value={valueFor(row)}
                onChange={(event) => setDraft((prev) => ({ ...prev, [row.product_id]: event.target.value }))}
                className="h-9 rounded-lg text-sm"
                aria-label={`New price for ${row.product_name}`}
              />
            </div>

            <div className="md:text-right">
              <Button
                size="sm"
                className="rounded-full"
                disabled={
                  submittingId === row.product_id ||
                  !isValidPrice(valueFor(row)) ||
                  !String(row.unit ?? "").trim()
                }
                onClick={() => onSubmit(row, Number(valueFor(row)))}
              >
                <Save className="mr-1 h-3.5 w-3.5" />
                {submittingId === row.product_id ? "Saving…" : "Update"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}