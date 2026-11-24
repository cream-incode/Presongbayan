import Reveal from "@/components/Reveal";

const steps = [
  {
    number: "01",
    title: "Search the product",
    body: "Pick a staple — rice, chicken, eggs, tomatoes — and narrow by category or market. Units are normalised so a kilo is compared with a kilo.",
  },
  {
    number: "02",
    title: "Check the reliability",
    body: "Each price shows when it was updated, who submitted it, and whether a reviewer verified it. Old records are flagged, never hidden.",
  },
  {
    number: "03",
    title: "Plan and budget",
    body: "Build a shopping list from the prices you trust, set a budget, then plan meals around what is left.",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-white sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-[hsl(var(--emerald))] opacity-40 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[hsl(var(--lime))]">How it works</p>
            <h2 className="mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-[2.6rem]">
              Three steps from market price to planned meal.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              No account needed to compare prices. Sign in when you want a saved shopping list, budgets and meal
              plans.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 100}>
              <div className="border-t border-white/15 pt-6">
                <span className="font-display text-4xl italic text-[hsl(var(--lime))]">{step.number}</span>
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}