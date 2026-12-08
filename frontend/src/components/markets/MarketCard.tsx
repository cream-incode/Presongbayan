import { useState } from "react";
import { ChevronDown, Clock, MapPin, Phone, Store } from "lucide-react";

export default function MarketCard({ market, vendors = [], recordCount = 0 }) {
  const [open, setOpen] = useState(false);

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-white p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold leading-tight">{market.name}</h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {market.city}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
          {market.stalls} stalls
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{market.address}</p>
      <p className="text-xs text-muted-foreground">{market.landmark}</p>

      <dl className="mt-4 space-y-2 rounded-xl bg-[hsl(var(--ivory))] p-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <dt className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Clock className="h-3.5 w-3.5" /> Mon–Fri
          </dt>
          <dd className="text-muted-foreground">{market.weekday_hours}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Clock className="h-3.5 w-3.5" /> Sat–Sun
          </dt>
          <dd className="text-muted-foreground">{market.weekend_hours}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Phone className="h-3.5 w-3.5" /> Contact
          </dt>
          <dd className="text-muted-foreground">{market.contact}</dd>
        </div>
      </dl>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{market.note}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--pale-sage))] px-2.5 py-1 text-primary">
          <Store className="h-3 w-3" /> {vendors.length} vendors
        </span>
        <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">
          {recordCount} price records
        </span>
        <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">
          {market.payment}
        </span>
      </div>

      {vendors.length > 0 && (
        <div className="mt-4 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 transition hover:text-primary"
            aria-expanded={open}
          >
            {open ? "Hide vendors" : "View vendors"}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <ul className="mt-3 space-y-2">
              {vendors.map((vendor) => (
                <li key={`${vendor.name}-${vendor.market_name}`} className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-foreground">{vendor.name}</span>
                  <span className="text-muted-foreground">{vendor.listings.length} items</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}