import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: ComponentType<LucideProps>;
  accent?: string;
}

export default function StatCard({ label, value, hint, icon: Icon, accent = "text-primary" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_18px_40px_-38px_rgba(23,76,56,0.6)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[hsl(var(--pale-sage))]">
            <Icon className={`h-4 w-4 ${accent}`} strokeWidth={1.8} />
          </span>
        )}
      </div>
      <p className="mt-3 font-heading text-[1.6rem] font-extrabold leading-none text-foreground">{value}</p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}
