import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { peso, shortDate } from "@/lib/format";
import { CATEGORY_LABELS, cheapest, mostRecent, priceRange } from "@/lib/catalog";

export default function ProductResultCard({ product, records }) {
  const low = cheapest(records);
  const range = priceRange(records);
  const latest = mostRecent(records);

  return (
    <Link
      to={`/compare/${product.id}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-700/25 hover:shadow-[0_24px_50px_-38px_rgba(23,76,56,0.55)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-xl">
            {product.emoji || "🛒"}
          </span>
          <div>
            <p className="font-heading text-[15px] font-bold leading-tight text-foreground">{product.name}</p>
            {product.name_fil && <p className="text-xs italic text-muted-foreground">{product.name_fil}</p>}
          </div>
        </div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {CATEGORY_LABELS[product.category] ?? product.category}
        </span>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
            Lowest listed
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-primary">
            {low ? peso(low.price) : "—"}
          </p>
          <p className="text-xs text-muted-foreground">{low?.unit ?? product.unit}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-medium text-muted-foreground">
            {records.length} vendor {records.length === 1 ? "price" : "prices"}
          </p>
          {range && range.min !== range.max && (
            <p className="text-[11px] text-muted-foreground">
              Range {peso(range.min)} – {peso(range.max)}
            </p>
          )}
        </div>
      </div>

      {low && (
        <div className="mt-4 rounded-xl bg-[hsl(var(--ivory))] px-3 py-2.5">
          <p className="text-[13px] font-semibold text-foreground">{low.vendor_name}</p>
          <p className="text-[11px] text-muted-foreground">{low.market_name}</p>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <div className="flex items-center gap-2">
          {low && <ReliabilityBadge status={low.status} />}
          <span className="text-[11px] text-muted-foreground">
            {latest ? `Updated ${shortDate(latest.last_updated)}` : ""}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 transition group-hover:gap-2">
          Compare
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}