import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

export default function FinalCta() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-border bg-white px-6 py-14 text-center shadow-[0_40px_90px_-70px_rgba(23,76,56,0.7)] sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-[36rem] rounded-full bg-[hsl(var(--sage))] opacity-60 blur-3xl"
            />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                Start with one market run
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-extrabold leading-tight sm:text-5xl">
                Plan the week. <span className="font-display font-normal italic text-emerald-800">Trust</span> the
                numbers.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                Compare today&apos;s sample prices, build a shopping list that respects your budget, and turn
                what is left into meals your household will actually eat.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/compare"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-[15px] font-semibold text-primary-foreground transition duration-300 hover:bg-[hsl(var(--forest-deep))] sm:w-auto"
                >
                  Compare prices
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex w-full items-center justify-center rounded-full border border-primary/15 px-7 py-3.5 text-[15px] font-semibold text-primary transition duration-300 hover:border-primary/35 hover:bg-[hsl(var(--pale-sage))] sm:w-auto"
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}