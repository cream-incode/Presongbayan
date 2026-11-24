import { BellRing, MapPin, Target, Trash2 } from "lucide-react";
import { peso } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";

export default function PriceAlertCard({ alert, best, onToggle, onDelete, busy }) {
  const target = Number(alert.target_price || 0);
  const current = best ? Number(best.price) : null;
  const reached = current !== null && current <= target;
  const gap = current ? ((current - target) / target) * 100 : null;
  const progress = current && target ? Math.min(100, Math.round((target / current) * 100)) : 0;

  return (
    <article className="rounded-2xl border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xl leading-none">{alert.emoji || "🎯"}</span>
            <h3 className="truncate text-sm font-bold">{alert.product_name}</h3>
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Target className="h-3 w-3" /> Target {peso(target)} {alert.unit}
          </p>
        </div>
        <Switch
          checked={alert.active !== false}
          onCheckedChange={(value) => onToggle(alert, value)}
          disabled={busy}
          aria-label={alert.active === false ? "Enable alert" : "Pause alert"}
        />
      </div>

      <div className="mt-4 rounded-xl bg-[hsl(var(--ivory))] p-3">
        {best ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Best price now</p>
              <p className="text-sm font-bold text-primary">{peso(current)}</p>
            </div>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" /> {best.vendor_name} · {best.market_name}
            </p>
            <Progress value={progress} className="mt-3 h-1.5" />
            <p className={`mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold ${reached ? "text-emerald-700" : "text-muted-foreground"}`}>
              <BellRing className="h-3 w-3" />
              {reached
                ? "Target reached — a matching price is available"
                : `${Math.round(gap ?? 0)}% above your target`}
            </p>
          </>
        ) : (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            No price record matches this product yet in the selected area.
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">{alert.city ? alert.city : "Any city"}</p>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 rounded-full text-destructive hover:text-destructive"
          onClick={() => onDelete(alert)}
          disabled={busy}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Remove
        </Button>
      </div>
    </article>
  );
}