import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BellRing, Target } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { usePrices, useProducts } from "@/hooks/useCatalog";
import { myAlertsQuery } from "@/hooks/useCommunity";
import { publicPrices } from "@/lib/catalog";
import { marketByName } from "@/lib/markets";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import PriceAlertForm from "@/components/alerts/PriceAlertForm";
import PriceAlertCard from "@/components/alerts/PriceAlertCard";

export const Route = createFileRoute("/_authed/price-alerts")({
  head: () => ({
    meta: [
      { title: "Price Alerts — PresyongBayan" },
      {
        name: "description",
        content: "Track a target price for your essential items and see when a nearby market meets it.",
      },
    ],
  }),
  component: PriceAlertsPage,
});

function PriceAlertsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: products = [] } = useProducts();
  const { data: prices = [] } = usePrices();
  const { data: alerts = [], isLoading } = useQuery(myAlertsQuery(user?.id));

  const records = useMemo(() => publicPrices(prices), [prices]);

  const rows = useMemo(
    () =>
      alerts.map((alert) => {
        const matches = records
          .filter((record) => record.product_id === alert.product_id)
          .filter((record) => {
            if (!alert.city) return true;
            return (record.city || marketByName(record.market_name)?.city) === alert.city;
          })
          .sort((a, b) => Number(a.price) - Number(b.price));
        return { alert, best: matches[0] ?? null };
      }),
    [alerts, records],
  );

  const reached = rows.filter(
    ({ alert, best }) => best && Number(best.price) <= Number(alert.target_price) && alert.active !== false,
  ).length;
  const paused = alerts.filter((alert) => alert.active === false).length;

  const update = useMutation<void, Error, { id: string; data: { active: boolean } }>({
    mutationFn: ({ id, data }) => base44.entities.PriceAlert.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts"] });
      toast.success("Alert updated");
    },
    onError: () => toast.error("Could not update that alert."),
  });

  const remove = useMutation<void, Error, string>({
    mutationFn: async (id) => { await base44.entities.PriceAlert.delete(id); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts"] });
      toast.success("Alert removed");
    },
    onError: () => toast.error("Could not remove that alert."),
  });

  return (
    <>
      <PageHeader
        eyebrow="Price watch"
        title="Tell us the price you are willing to pay."
        description="Set a target for any tracked item. Each time this page loads we check the live price records and tell you whether your target is already available nearby."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Active alerts" value={`${alerts.length - paused}`} hint="Being checked" icon={Target} />
          <StatCard
            label="Targets met"
            value={`${reached}`}
            hint="A matching price is available now"
            icon={BellRing}
            accent="text-emerald-700"
          />
          <StatCard label="Paused" value={`${paused}`} hint="Kept, but not checked" icon={BellRing} accent="text-muted-foreground" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div>
            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((key) => (
                  <div key={key} className="h-56 animate-pulse rounded-2xl border border-border bg-secondary/60" />
                ))}
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                  <BellRing className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h2 className="mt-5 text-lg font-bold">No price alerts yet</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Pick an essential item from the form and set the price you would happily pay. Rice, eggs and
                  vegetables move the most, so they are a good place to start.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {rows.map(({ alert, best }) => (
                  <PriceAlertCard
                    key={alert.id}
                    alert={alert}
                    best={best}
                    busy={update.isPending || remove.isPending}
                    onToggle={(target, value) => update.mutate({ id: target.id, data: { active: value } })}
                    onDelete={(target) => remove.mutate(target.id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <PriceAlertForm
              products={products}
              isSignedIn
              onCreated={() => queryClient.invalidateQueries({ queryKey: ["price-alerts"] })}
            />
            <p className="rounded-2xl border border-border bg-[hsl(var(--pale-sage))] p-4 text-[11px] leading-relaxed text-primary/80">
              Alerts are checked inside the app only. This prototype does not send SMS or email messages, so
              open this page before a market trip to see the current status.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}