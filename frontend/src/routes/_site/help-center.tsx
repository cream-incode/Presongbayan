import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CircleHelp, Megaphone, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import { RELIABILITY, RELIABILITY_ORDER } from "@/lib/reliability";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_site/help-center")({
  head: () => ({
    meta: [
      { title: "Help Center — PresyongBayan" },
      {
        name: "description",
        content:
          "Answers about price reliability labels, how market data is verified, and how to use PresyongBayan's comparison, budget and meal tools.",
      },
    ],
  }),
  component: HelpCenterPage,
});

const FAQS = [
  {
    q: "What does each reliability label mean?",
    a: "Every price carries one of five states. Verified means a reviewer confirmed the price within 7 days. Pending Review means a submission is in the queue. Unverified means it was submitted but not reviewed. Needs Update means a reviewer found a mismatch and asked for a correction. Outdated means it has not been confirmed for more than 30 days.",
  },
  {
    q: "Why do you show outdated prices instead of hiding them?",
    a: "Hiding a price makes a product look like it has no data, which is worse for a buyer. We keep the record visible, label it clearly and tell you how old it is, so you can treat it as a rough guide rather than a fact.",
  },
  {
    q: "How is a price verified?",
    a: "A vendor or contributor submits the product, price, unit and market. The record starts as Pending Review. A reviewer checks the product, the unit and the market, then approves it as Verified, requests a correction, or rejects it. Rejected submissions never appear as a price.",
  },
  {
    q: "Who submits the prices?",
    a: "Vendors with a vendor account submit their own stall prices, and administrators can add or correct records during review. Households contribute through community reports when a listed price no longer matches the stall.",
  },
  {
    q: "How accurate is the budget calculator?",
    a: "It totals the exact items and quantities in your shopping list using the prices attached when you added each item. If a price you added was unverified or outdated, the badge carries over to the line item so you know which parts of the total are firm.",
  },
  {
    q: "Is the meal planner using AI?",
    a: "No. It is a rule-based planner that ranks meals from a fixed recipe library against your budget, household size and diet preference. The output is deterministic and every cost comes from the sample price data.",
  },
  {
    q: "How do I report a wrong price?",
    a: "Open Community Reports, sign in, and file a report with the market, stall and the price you actually saw. Reports appear publicly and are read by the review team.",
  },
  {
    q: "Where can I see if a price is going up?",
    a: "Price Trends shows the monthly average, lowest and highest price for the eight essential commodities and flags the cheapest month to buy. Market Insights compares cities and categories.",
  },
];

const GUIDES = [
  {
    title: "Reading a price record",
    body: "A record is more than a number. Check the vendor, the market, the unit, the date and the reliability state together. A cheap price from an outdated record at a far market can cost more than a slightly higher verified one nearby.",
  },
  {
    title: "Checking the unit before comparing",
    body: "Rice, meat, fish and vegetables are listed per kilo, eggs per piece, cooking oil and vinegar per litre, and leafy greens per bundle. Comparing a per-piece price against a per-kilo price is the most common comparison mistake.",
  },
  {
    title: "Using the five states in a decision",
    body: "Trust Verified records for a firm budget. Treat Pending and Unverified as leads to confirm. Use Needs Update only after checking the note. Treat Outdated as a historical reference, not today's price.",
  },
];

function HelpCenterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help center"
        title="How to read a price, and what to do when it looks wrong."
        description="Short guides on the reliability labels, the verification workflow and the tools on PresyongBayan."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            <div className="flex items-center gap-2">
              <CircleHelp className="h-4 w-4 text-emerald-800" />
              <h2 className="text-base font-bold">Frequently asked questions</h2>
            </div>
            <Accordion type="single" collapsible className="mt-4 rounded-2xl border border-border bg-white px-5">
              {FAQS.map((item, index) => (
                <AccordionItem key={item.q} value={`faq-${index}`} className="border-border">
                  <AccordionTrigger className="py-4 text-left text-sm font-semibold hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <div className="mt-8 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-800" />
              <h2 className="text-base font-bold">Guides</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {GUIDES.map((guide) => (
                <article key={guide.title} className="rounded-2xl border border-border bg-white p-5">
                  <h3 className="text-sm font-bold leading-tight">{guide.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{guide.body}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-white p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-800" />
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
                  The five labels
                </p>
              </div>
              <ul className="mt-4 space-y-3.5">
                {RELIABILITY_ORDER.map((key) => {
                  const state = RELIABILITY[key];
                  return (
                    <li key={key}>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${state.tone}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${state.dot}`} />
                        {state.label}
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{state.description}</p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-5">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-emerald-800" />
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
                  Still stuck?
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-primary/80">
                If a price looks wrong, file a community report. The review team reads every one and applies
                confirmed corrections to the record.
              </p>
              <Link
                to="/community-reports"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                Report a price <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}