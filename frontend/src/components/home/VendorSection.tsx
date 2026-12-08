import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, MessageSquareWarning, History } from "lucide-react";
import Reveal from "@/components/Reveal";

const flow = [
  {
    icon: ClipboardCheck,
    title: "Submit with proof of context",
    body: "Vendor, market, product, unit and price — submitted with a date so the record can be judged.",
  },
  {
    icon: History,
    title: "Reviewed, not assumed",
    body: "Every submission lands in a review queue. A reviewer approves it, rejects it, or asks for a correction.",
  },
  {
    icon: MessageSquareWarning,
    title: "Corrections stay visible",
    body: "If a unit or price is wrong, the record is flagged Needs Update instead of silently disappearing.",
  },
];

export default function VendorSection() {
  return (
    <section className="relative overflow-hidden bg-[hsl(var(--forest-deep))] py-20 text-white sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grain opacity-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[hsl(var(--emerald))] opacity-30 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[hsl(var(--lime))]">
              For market vendors
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">
              Put your stall on record.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65">
              Vendors keep their own prices current. Transparency works both ways: buyers see who submitted a
              price and when, and vendors get a fair, documented listing instead of a rumour.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/vendor/submit"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[hsl(var(--lime))] px-6 py-3 text-sm font-bold text-[hsl(var(--forest-deep))] transition duration-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--forest-deep))]"
              >
                Submit a price
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/vendor"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white/90 transition duration-300 hover:border-white/50 hover:bg-white/5"
              >
                Vendor dashboard
              </Link>
            </div>
          </Reveal>

          <div className="space-y-3">
            {flow.map((item, index) => (
              <Reveal key={item.title} delay={index * 90}>
                <div className="flex gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm transition duration-300 hover:border-[hsl(var(--lime))]/40 hover:bg-white/[0.07]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[hsl(var(--lime))]">
                    <item.icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/60">{item.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}