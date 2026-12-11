import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { peso } from "@/lib/format";

const HERO_IMAGE =
  "https://media.base44.com/images/public/6afc7e04ad1eeffbac56d3b9/00bb39f3b_generated_image.png";

const stats = [
  { value: "24", label: "staple items tracked" },
  { value: "5", label: "wet markets represented" },
  { value: "5", label: "reliability states" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_15%_0%,hsl(var(--sage))_0%,transparent_55%),radial-gradient(80%_70%_at_100%_0%,hsl(var(--pale-sage))_0%,transparent_60%)]"
      />
      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-24 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-white/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-600 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-700" />
            </span>
            Philippine market price intelligence
          </span>

          <h1 className="mt-6 font-heading text-[2.7rem] font-extrabold leading-[1.03] tracking-tight text-foreground sm:text-6xl lg:text-[4.2rem]">
            Make every{" "}
            <span className="font-display font-normal italic text-emerald-800">peso</span> count.
          </h1>

          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
            Compare local market prices, check price reliability, and plan your shopping and meals with
            confidence. PresyongBayan shows you not just the cheapest price, but whether you can trust it.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/compare"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-[0_14px_30px_-14px_rgba(23,76,56,0.65)] transition duration-300 hover:bg-[hsl(var(--forest-deep))] hover:shadow-[0_18px_36px_-14px_rgba(23,76,56,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Compare prices
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/15 bg-white/70 px-7 py-3.5 text-[15px] font-semibold text-primary backdrop-blur transition duration-300 hover:border-primary/30 hover:bg-white"
            >
              Explore features
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <dl className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-border/80 pt-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="font-heading text-2xl font-extrabold text-foreground">{stat.value}</dt>
                <dd className="text-xs font-medium text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-white p-2 shadow-[0_40px_80px_-50px_rgba(23,76,56,0.55)]">
            <Image
              src={HERO_IMAGE}
              alt="Fresh vegetables and produce arranged at a Filipino public market stall"
              className="h-[320px] w-full rounded-[1.35rem] object-cover sm:h-[420px] lg:h-[480px]"
            />
            <div className="pointer-events-none absolute inset-2 rounded-[1.35rem] bg-gradient-to-t from-[#0B2A20]/55 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">Market record</p>
                <p className="mt-1 font-heading text-lg font-bold">Tomatoes · per kg</p>
                <p className="text-xs text-white/75">Taguig Public Market · Aling Baby Gulay</p>
              </div>
              <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-primary">
                {peso(68)}
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-white p-4 shadow-[0_24px_50px_-38px_rgba(23,76,56,0.6)] sm:absolute sm:-left-8 sm:-bottom-10 sm:mt-0 sm:w-[19rem] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Well-milled rice · per kg
              </p>
              <BadgeCheck className="h-4 w-4 text-emerald-700" />
            </div>
            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[hsl(var(--pale-sage))] px-3 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-foreground">Baclaran Public Market</p>
                  <p className="text-[11px] text-muted-foreground">Updated Nov 15, 2026</p>
                </div>
                <div className="text-right">
                  <p className="font-heading text-base font-extrabold text-primary">{peso(52)}</p>
                  <ReliabilityBadge status="verified" className="mt-1" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-foreground">Cubao Farmers Market</p>
                  <p className="text-[11px] text-muted-foreground">Updated Sep 28, 2026</p>
                </div>
                <div className="text-right">
                  <p className="font-heading text-base font-extrabold text-muted-foreground line-through decoration-1">
                    {peso(54.5)}
                  </p>
                  <ReliabilityBadge status="outdated" className="mt-1" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}