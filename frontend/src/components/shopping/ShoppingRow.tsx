import { Minus, Plus, Trash2 } from "lucide-react";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { peso } from "@/lib/format";

export default function ShoppingRow({ item, onChangeQuantity, onRemove, busy }) {
  const step = /kg|L|litre|liter/i.test(item.unit ?? "") ? 0.25 : 1;
  const quantity = Number(item.quantity || 0);
  const line = quantity * Number(item.unit_price || 0);

  return (
    <div className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-lg">
        {item.emoji || "🛒"}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{item.product_name}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {item.vendor_name} · {item.market_name}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">
            {peso(item.unit_price)} {item.unit}
          </span>
          {item.reliability && <ReliabilityBadge status={item.reliability} />}
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-border bg-white p-0.5">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={busy || quantity <= step}
          onClick={() => onChangeQuantity(Math.max(step, quantity - step))}
          className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[2.6rem] text-center text-xs font-bold text-foreground">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={busy}
          onClick={() => onChangeQuantity(quantity + step)}
          className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="w-20 text-right">
        <p className="text-sm font-bold text-foreground">{peso(line)}</p>
        <p className="text-[10px] text-muted-foreground">subtotal</p>
      </div>

      <button
        type="button"
        aria-label={`Remove ${item.product_name}`}
        onClick={onRemove}
        disabled={busy}
        className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition hover:bg-[#FBEDEA] hover:text-[#8E3B31] disabled:opacity-40"
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.7} />
      </button>
    </div>
  );
}