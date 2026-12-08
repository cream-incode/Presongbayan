import { Link } from "react-router-dom";
import { reliabilityOf } from "@/lib/reliability";
import { RELIABILITY_ORDER } from "@/lib/reliability";
import Reveal from "@/components/Reveal";

export default function ReliabilitySection() {
  return (
    <section id="reliability" className="relative border-y border-border bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Price reliability</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
            Not every price deserves the same trust.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            A cheap price is only useful if you can rely on it. Every record in PresyongBayan carries a
            reliability state, the date it was last updated, and who submitted it — so you always know how much
            weight to give it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {RELIABILITY_ORDER.map((key, index) => {
            const meta = reliabilityOf(key);
            return (
              <Reveal key={key} delay={index * 70}>
                <div className="flex h-full flex-col rounded-2xl border border-border bg-[hsl(var(--ivory))] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-700/25 hover:shadow-[0_18px_40px_-28px_rgba(23,76,56,0.45)]">
                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.tone}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>
                  <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">{meta.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120} className="mt-8">
          <div className="flex flex-col gap-4 rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-primary">
              Units are normalised too — per kilo, per piece, per litre — so you never compare two prices that
              are not measured the same way.
            </p>
            <Link
              to="/compare"
              className="shrink-0 text-sm font-semibold text-emerald-800 underline decoration-[hsl(var(--lime))] decoration-2 underline-offset-4 transition hover:text-primary"
            >
              See it in the comparison table
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}