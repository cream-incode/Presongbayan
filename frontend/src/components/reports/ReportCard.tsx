import { CheckCircle2, Clock, MapPin, Megaphone } from "lucide-react";
import { peso, shortDate } from "@/lib/format";
import { REPORT_TYPES } from "@/components/reports/ReportForm";

const STATUS_TONE = {
  open: "border-[#F0DCB8] bg-[#FBF3E4] text-[#855A18]",
  investigating: "border-[#D8E1EB] bg-[#EDF2F7] text-[#3F5A72]",
  resolved: "border-[#BEDDC8] bg-[#E8F4EB] text-[#1B5B3B]",
};

const STATUS_ICON = { open: Megaphone, investigating: Clock, resolved: CheckCircle2 };

function typeLabel(value) {
  return REPORT_TYPES.find((type) => type.value === value)?.label ?? "Report";
}

export default function ReportCard({ report }) {
  const tone = STATUS_TONE[report.status] ?? STATUS_TONE.open;
  const Icon = STATUS_ICON[report.status] ?? Megaphone;

  return (
    <article className="rounded-2xl border border-border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
            {typeLabel(report.report_type)}
          </p>
          <h3 className="mt-1 text-sm font-bold">
            {report.product_name || "Market issue"}
            {report.vendor_name ? <span className="font-normal text-muted-foreground"> · {report.vendor_name}</span> : null}
          </h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <MapPin className="h-3 w-3" /> {report.market_name}
            {report.city ? `, ${report.city}` : ""}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${tone}`}>
          <Icon className="h-3 w-3" /> {report.status}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-foreground/80">{report.note}</p>

      {(report.reported_price || report.observed_price) && (
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
          {report.reported_price ? (
            <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">
              Listed: {peso(report.reported_price)}
            </span>
          ) : null}
          {report.observed_price ? (
            <span className="rounded-full bg-[hsl(var(--pale-sage))] px-2.5 py-1 text-primary">
              At the stall: {peso(report.observed_price)}
            </span>
          ) : null}
        </div>
      )}

      {report.resolution_note && (
        <p className="mt-3 rounded-xl bg-[#E8F4EB] px-3 py-2 text-xs leading-relaxed text-[#1B5B3B]">
          Reviewer note: {report.resolution_note}
        </p>
      )}

      <p className="mt-3 text-[11px] text-muted-foreground">
        Reported {shortDate(report.created_date)}
      </p>
    </article>
  );
}