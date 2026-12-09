import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, FileText, History, ShieldCheck, Store, Users } from "lucide-react";
import type { DemoRole } from "@/features/demo/demoStore";
import { useDemoStore } from "@/features/demo/demoStore";

type DemoModule = {
  title: string;
  description: string;
  icon: typeof Store;
  status: string;
  to?: string;
  roles: DemoRole[];
};

const modules: DemoModule[] = [
  {
    title: "Vendor application",
    description: "Apply to become a verified market vendor.",
    icon: Store,
    status: "Customer workflow",
    to: "/demo/vendor-application",
    roles: ["customer"],
  },
  {
    title: "Application status",
    description: "Follow your vendor application and review decisions.",
    icon: ClipboardCheck,
    status: "Applicant view",
    to: "/demo/application-status",
    roles: ["customer", "vendor"],
  },
  {
    title: "Vendor verification",
    description: "Review submitted applications and record a demo decision.",
    icon: ShieldCheck,
    status: "Admin workflow",
    to: "/demo/vendor-verification",
    roles: ["admin"],
  },
  {
    title: "User management",
    description: "Inspect sample accounts and change their demo role or status.",
    icon: Users,
    status: "Admin workflow",
    to: "/demo/users",
    roles: ["admin"],
  },
  {
    title: "Activity log",
    description: "Review actions recorded across this browser-based demo.",
    icon: History,
    status: "Admin audit preview",
    to: "/demo/activity-log",
    roles: ["admin"],
  },
  {
    title: "Supporting documents",
    description: "Review document requirements and submitted document metadata.",
    icon: FileText,
    status: "Vendor workspace",
    to: "/demo/supporting-documents",
    roles: ["vendor"],
  },
  {
    title: "My activity",
    description: "Review your own recorded actions and application history.",
    icon: History,
    status: "Personal history",
    to: "/demo/my-activity",
    roles: ["customer", "vendor"],
  },
];

export default function DemoWorkspacePage() {
  const {
    data,
    selectedDemoUser,
    setSelectedDemoUserId,
    resetDemoData,
  } = useDemoStore();

  const pendingCount = data.applications.filter(
    (application) => application.status === "pending",
  ).length;

  const verifiedCount = data.applications.filter(
    (application) => application.status === "verified",
  ).length;

  const handleReset = () => {
    if (window.confirm("Reset all PresyongBayan demo data in this browser?")) {
      resetDemoData();
      setSelectedDemoUserId("demo-user-001");
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="border-b border-amber-300/70 bg-amber-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-900">
            Demo mode · Sample data only
          </p>
          <p className="text-sm leading-relaxed text-amber-900/80">
            This workspace is a frontend demonstration. Changes are stored in this browser only.
            No real accounts, documents, approvals, or backend records are affected.
          </p>
        </div>
      </div>

      <header className="border-b border-border bg-[hsl(var(--ivory))]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Link to="/" className="text-sm font-semibold text-primary hover:underline">
              ← PresyongBayan home
            </Link>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              Interactive preview workspace
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground">
              PresyongBayan Demo
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Explore the vendor application and administration workflows using fictional accounts
              and browser-local sample data.
            </p>
          </div>

          <div className="w-full rounded-2xl border border-border bg-card p-4 md:max-w-xs">
            <label htmlFor="demo-identity" className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Preview identity
            </label>
            <select
              id="demo-identity"
              value={selectedDemoUser?.id ?? ""}
              onChange={(event) => setSelectedDemoUserId(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-ring"
            >
              {data.users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} · {user.role}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-muted-foreground">
              {selectedDemoUser
                ? `${selectedDemoUser.email} · ${selectedDemoUser.status}`
                : "Choose a sample identity"}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Demo data summary">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">Demo overview</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                A live summary of the sample data in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="self-start rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted-foreground transition hover:border-destructive/50 hover:text-destructive sm:self-auto"
            >
              Reset demo data
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Sample accounts", value: data.users.length },
              { label: "Applications", value: data.applications.length },
              { label: "Pending review", value: pendingCount },
              { label: "Verified", value: verifiedCount },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-foreground">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">Demo modules</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Features available to the selected preview role.
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {modules.filter((module) => module.roles.includes(selectedDemoUser?.role ?? "customer")).map((module) => {
              const Icon = module.icon;

              return (
                <article
                  key={module.title}
                  className="flex min-h-48 flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      {module.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                    {module.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {module.description}
                  </p>
                  {module.to ? (
                    <Link
                      to={module.to}
                      className="mt-auto flex items-center gap-1 pt-4 text-xs font-semibold text-primary hover:underline"
                    >
                      Open demo module
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <div className="mt-auto flex items-center gap-1 pt-4 text-xs font-semibold text-muted-foreground">
                      Preview module being integrated
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <footer className="mt-10 border-t border-border py-5 text-xs leading-relaxed text-muted-foreground">
          Demo data is not production data. Document selections are not securely uploaded, and
          administrator actions in this workspace do not change real user accounts.
        </footer>
      </div>
    </main>
  );
}





