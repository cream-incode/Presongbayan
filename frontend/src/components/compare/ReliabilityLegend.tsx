import ReliabilityBadge from "@/components/ReliabilityBadge";
import { RELIABILITY, RELIABILITY_ORDER } from "@/lib/reliability";

export default function ReliabilityLegend({ compact = false }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-800">
        How to read a price
      </p>
      <ul className="mt-3 space-y-2.5">
        {RELIABILITY_ORDER.map((key) => (
          <li key={key} className="flex flex-wrap items-center gap-2">
            <ReliabilityBadge status={key} />
            {!compact && (
              <span className="text-[11px] leading-relaxed text-muted-foreground">
                {RELIABILITY[key].short}
              </span>
            )}
          </li>
        ))}
      </ul>
      {!compact && (
        <p className="mt-4 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
          Records older than 30 days are flagged Outdated even if they were once verified. Rejected submissions
          are never shown as a price.
        </p>
      )}
    </div>
  );
}