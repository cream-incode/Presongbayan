import {
  ArrowLeftRight,
  ShieldCheck,
  ListChecks,
  Wallet,
  CookingPot,
  Store,
} from "lucide-react";
import Reveal from "@/components/Reveal";

const features = [
  {
    icon: ArrowLeftRight,
    title: "Side-by-side comparison",
    body: "Search two dozen staple items across the markets represented and compare vendor prices for the same product unit in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Reliability, not just price",
    body: "Verified, pending, unverified, needs update, outdated — the state of every record is visible before you trust it.",
  },
  {
    icon: ListChecks,
    title: "One shopping list",
    body: "Add products with the market you plan to buy from, adjust quantities, and watch the running total update instantly.",
  },
  {
    icon: Wallet,
    title: "Budget that talks back",
    body: "Set a household budget and see what is left, or by how much the basket goes over, as you shop.",
  },
  {
    icon: CookingPot,
    title: "Budget meal planning",
    body: "Get Filipino meal suggestions costed from ingredient prices, matched to your budget, household size and days.",
  },
  {
    icon: Store,
    title: "Vendors on record",
    body: "Vendors submit their own prices with a market and date. Reviewers approve, reject or ask for corrections.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">What it does</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">
              Built around the way Filipino households actually shop.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <p className="text-[15px] leading-relaxed text-muted-foreground lg:pb-2">
              Weekly marketing is a list, a route, and a budget. PresyongBayan keeps all three together: choose
              the market, know how fresh the price is, then plan meals that fit what is left.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 60}>
              <div className="group h-full bg-white p-7 transition-colors duration-300 hover:bg-[hsl(var(--pale-sage))]">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-[hsl(var(--ivory))] text-primary transition-colors duration-300 group-hover:border-emerald-700/20 group-hover:bg-primary group-hover:text-[hsl(var(--lime))]">
                  <feature.icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="mt-5 text-[17px] font-bold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}