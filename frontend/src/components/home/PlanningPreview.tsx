import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, Wallet, Check } from "lucide-react";
import Reveal from "@/components/Reveal";
import { peso } from "@/lib/format";

const BASKET = [
  { name: "Well-milled rice", qty: "5 kg", unitPrice: 52 },
  { name: "Whole chicken", qty: "1.5 kg", unitPrice: 190 },
  { name: "Eggs (medium)", qty: "12 pcs", unitPrice: 8.5 },
  { name: "Tomatoes", qty: "1 kg", unitPrice: 68 },
];

const BUDGET = 850;

export default function PlanningPreview() {
  const items = BASKET.map((item) => {
    const qty = parseFloat(item.qty);
    return { ...item, subtotal: qty * item.unitPrice };
  });
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const remaining = BUDGET - total;
  const used = Math.min(100, Math.round((total / BUDGET) * 100));

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
            Shopping list &amp; budget
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">
            Know what the basket costs before you leave the house.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Add products at the price you trust, set the quantity you actually need, and pick the market you plan
            to visit. Subtotals and the running total update as you go — and a budget bar tells you how much room
            you still have.
          </p>

          <ul className="mt-8 space-y-4">
            {[
              {
                icon: ListChecks,
                title: "Quantity-aware totals",
                body: "Half a kilo, twelve pieces, one litre — unit prices are multiplied correctly, every time.",
              },
              {
                icon: Wallet,
                title: "Budget guardrail",
                body: "Set a household budget and see the exact amount remaining, or the shortfall when you go over.",
              },
              {
                icon: Check,
                title: "Clear shopping summary",
                body: "A per-market summary so you know which stall each item is coming from.",
              },
            ].map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-white text-primary">
                  <item.icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <Link
            to="/shopping-list"
            className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-primary"
          >
            Try the shopping list
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Reveal delay={100}>
          <div className="rounded-3xl border border-border bg-white p-5 shadow-[0_30px_70px_-55px_rgba(23,76,56,0.6)] sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Weekly basket
                </p>
                <p className="mt-1 font-heading text-lg font-bold">Saturday market run</p>
              </div>
              <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                Sample
              </span>
            </div>

            <ul className="mt-5 divide-y divide-border">
              {items.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.qty} × {peso(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-foreground">{peso(item.subtotal)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-2xl bg-[hsl(var(--pale-sage))] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-primary">Total</span>
                <span className="font-heading text-lg font-extrabold text-primary">{peso(total)}</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[hsl(var(--emerald))] transition-all duration-700"
                  style={{ width: `${used}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                <span>Budget {peso(BUDGET)}</span>
                <span className={remaining < 0 ? "font-bold text-[#8E3B31]" : "font-bold text-emerald-800"}>
                  {remaining < 0 ? `${peso(Math.abs(remaining))} over` : `${peso(remaining)} left`}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}