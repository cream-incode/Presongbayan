import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, MapPin, Save, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { CITIES, MARKET_NAMES, marketsInCity } from "@/lib/markets";
import { accountTypeLabel } from "@/lib/nav";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authed/app-settings")({
  head: () => ({
    meta: [
      { title: "App Settings — PresyongBayan" },
      {
        name: "description",
        content: "Update your location preferences, notification settings and personal account information.",
      },
    ],
  }),
  component: AppSettingsPage,
});

const NOTIFICATIONS = [
  {
    key: "notify_price_alerts",
    label: "Price alert updates",
    hint: "Show a banner on the price alerts page when a target price is met.",
  },
  {
    key: "notify_market_digest",
    label: "Monthly market digest",
    hint: "Include this account in the monthly summary of price movement for your city.",
  },
  {
    key: "notify_review_updates",
    label: "Review outcomes",
    hint: "Let me know when a report I filed is resolved or a correction is requested.",
  },
];

function AppSettingsPage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    default_city: "",
    default_market: "",
    notify_price_alerts: true,
    notify_market_digest: true,
    notify_review_updates: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name ?? "",
      default_city: user.default_city ?? user.city ?? "",
      default_market: user.default_market ?? user.market_name ?? "",
      notify_price_alerts: user.notify_price_alerts !== false,
      notify_market_digest: user.notify_market_digest !== false,
      notify_review_updates: user.notify_review_updates === true,
    });
  }, [user]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: form.full_name.trim(),
        default_city: form.default_city,
        default_market: form.default_market,
        notify_price_alerts: form.notify_price_alerts,
        notify_market_digest: form.notify_market_digest,
        notify_review_updates: form.notify_review_updates,
      });
      await refresh();
      toast.success("Settings saved");
    } catch {
      toast.error("Could not save your settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const marketOptions = form.default_city
    ? marketsInCity(form.default_city).map((market) => market.name)
    : MARKET_NAMES;

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Your preferences"
        description="Where you shop, what you want to hear about, and the details attached to your account."
      />

      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={save} className="space-y-4">
          <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold">Personal information</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="full_name" className="text-xs font-semibold text-muted-foreground">
                  Full name
                </Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  onChange={(event) => update("full_name", event.target.value)}
                  className="mt-1.5 h-11 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Email</Label>
                <Input value={user?.email ?? ""} readOnly disabled className="mt-1.5 h-11 rounded-xl" />
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> {accountTypeLabel(user)} account ·{" "}
              <Link to="/profile" className="font-semibold text-emerald-800 hover:text-primary">
                change account type and vendor details
              </Link>
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold">Location preferences</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Used to prioritise nearby markets in price comparison, market locations and new price alerts.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Default city</Label>
                <select
                  value={form.default_city}
                  onChange={(event) => update("default_city", event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm"
                >
                  <option value="">No preference</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Preferred market</Label>
                <select
                  value={form.default_market}
                  onChange={(event) => update("default_market", event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm"
                >
                  <option value="">No preference</option>
                  {marketOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold">Notifications</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              These preferences control what PresyongBayan highlights for you inside the app. No external
              messages are sent from this prototype.
            </p>
            <ul className="mt-4 divide-y divide-border">
              {NOTIFICATIONS.map((item) => (
                <li key={item.key} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{item.hint}</p>
                  </div>
                  <Switch
                    checked={Boolean(form[item.key])}
                    onCheckedChange={(value) => update(item.key, value)}
                    aria-label={item.label}
                  />
                </li>
              ))}
            </ul>
          </section>

          <div className="flex justify-end">
            <Button type="submit" className="rounded-full" disabled={saving}>
              <Save className="mr-1.5 h-4 w-4" /> {saving ? "Saving…" : "Save settings"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
