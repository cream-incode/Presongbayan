import { Link } from "react-router-dom";
import { Brand } from "@/components/layout/SiteHeader";

const columns = [
  {
    title: "Explore prices",
    links: [
      { label: "Compare prices", to: "/compare" },
      { label: "Price trends", to: "/price-trends" },
      { label: "Market insights", to: "/market-insights" },
      { label: "Market locations", to: "/market-locations" },
      { label: "Vendor search", to: "/vendor-search" },
    ],
  },
  {
    title: "Plan & learn",
    links: [
      { label: "Meal planner", to: "/meal-planner" },
      { label: "Recipe library", to: "/recipe-library" },
      { label: "Budget calculator", to: "/budget" },
      { label: "Savings tips", to: "/savings-tips" },
      { label: "Help center", to: "/help-center" },
      { label: "Community reports", to: "/community-reports" },
    ],
  },
  {
    title: "For vendors",
    links: [
      { label: "Vendor hub", to: "/vendor-hub" },
      { label: "Vendor dashboard", to: "/vendor" },
      { label: "Submit a price", to: "/vendor/submit" },
      { label: "Submission history", to: "/vendor/history" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Shopping list", to: "/shopping-list" },
      { label: "Price alerts", to: "/price-alerts" },
      { label: "Expense history", to: "/expense-history" },
      { label: "App settings", to: "/app-settings" },
      { label: "Profile & settings", to: "/profile" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-[hsl(var(--pale-sage))]">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_repeat(4,1fr)]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A web-based market price comparison and AI-assisted budget meal planning system for Filipino
              households, built as an academic BS Computer Science project.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--lime))]" />
              Prototype build · sample market data
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PresyongBayan. Academic prototype, not a commercial service.</p>
          <p className="max-w-xl sm:text-right">
            All prices shown are illustrative sample data for demonstration. Always confirm prices with the
            vendor or market before purchase.
          </p>
        </div>
      </div>
    </footer>
  );
}