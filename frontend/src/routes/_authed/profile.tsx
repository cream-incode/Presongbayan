import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LogOut, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { accountTypeLabel } from "@/lib/nav";
import { shortDate } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — PresyongBayan" },
      { name: "description", content: "Manage your account details and how you use PresyongBayan." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, refresh, logout } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    account_type: "customer",
    business_name: "",
    market_name: "",
    city: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name ?? "",
      account_type: user.account_type === "vendor" ? "vendor" : "customer",
      business_name: user.business_name ?? "",
      market_name: user.market_name ?? "",
      city: user.city ?? "",
    });
  }, [user]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: form.full_name,
        account_type: form.account_type,
        business_name: form.business_name,
        market_name: form.market_name,
        city: form.city,
      });
      await refresh();
      toast.success("Profile updated");
    } catch {
      toast.error("Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Profile & settings"
        description="Your details, and whether you use PresyongBayan as a household or as a market vendor."
      />

      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-base font-bold text-primary">
                {(user?.full_name || user?.email || "U").slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-bold">{user?.full_name || "PresyongBayan user"}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> {accountTypeLabel(user)} account
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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

          <div className="mt-4">
            <Label className="text-xs font-semibold text-muted-foreground">I use PresyongBayan as</Label>
            <Select value={form.account_type} onValueChange={(value) => update("account_type", value)}>
              <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="customer">A customer planning a household budget</SelectItem>
                <SelectItem value="vendor">A vendor submitting market prices</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Selecting the vendor profile describes how you use PresyongBayan. Vendor workspace access requires the vendor role to be granted through the account approval process.
            </p>
          </div>

          {form.account_type === "vendor" && (
            <div className="mt-5 rounded-2xl border border-border bg-[hsl(var(--ivory))] p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
                Vendor details
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="business_name" className="text-xs font-semibold text-muted-foreground">
                    Stall or business name
                  </Label>
                  <Input
                    id="business_name"
                    value={form.business_name}
                    onChange={(event) => update("business_name", event.target.value)}
                    placeholder="Aling Nena Rice Dealer"
                    className="mt-1.5 h-11 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <Label htmlFor="market_name" className="text-xs font-semibold text-muted-foreground">
                    Market
                  </Label>
                  <Input
                    id="market_name"
                    value={form.market_name}
                    onChange={(event) => update("market_name", event.target.value)}
                    placeholder="Baclaran Public Market"
                    className="mt-1.5 h-11 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <Label htmlFor="city" className="text-xs font-semibold text-muted-foreground">
                    City
                  </Label>
                  <Input
                    id="city"
                    value={form.city}
                    onChange={(event) => update("city", event.target.value)}
                    placeholder="Pasay City"
                    className="mt-1.5 h-11 rounded-xl bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="text-[11px] text-muted-foreground">
              {user?.created_date ? `Member since ${shortDate(user.created_date)}` : ""}
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => logout()}>
                <LogOut className="mr-1.5 h-4 w-4" /> Sign out
              </Button>
              <Button type="submit" className="rounded-full" disabled={saving}>
                <Save className="mr-1.5 h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-4 rounded-2xl border border-border bg-[hsl(var(--pale-sage))] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
            About this prototype
          </p>
          <p className="mt-2 text-xs leading-relaxed text-primary/80">
            PresyongBayan is an academic BS Computer Science project. Market prices are illustrative sample
            records, meal suggestions are generated by a rule-based planner, and no live market feed or live AI
            model is connected. Administrator tools are restricted to the admin role.
          </p>
        </div>
      </div>
    </>
  );
}
