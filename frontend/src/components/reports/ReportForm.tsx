import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { MARKET_NAMES, marketByName } from "@/lib/markets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const REPORT_TYPES = [
  { value: "price_inaccuracy", label: "Price does not match the stall" },
  { value: "wrong_unit", label: "Wrong unit or quantity" },
  { value: "stall_closed", label: "Vendor or stall closed" },
  { value: "stock_shortage", label: "Product out of stock" },
  { value: "overpricing", label: "Suspected overpricing" },
  { value: "other", label: "Something else" },
];

type ReportSubmission = { report_type: string; product_name: string; vendor_name: string; market_name: string; city: string; reported_price?: number; observed_price?: number; note: string; status: string }
type ReportFormErrors = Partial<Record<"market_name" | "note", string>>

export default function ReportForm({ onCreated }) {
  const [form, setForm] = useState({
    report_type: "price_inaccuracy",
    product_name: "",
    vendor_name: "",
    market_name: "",
    reported_price: "",
    observed_price: "",
    note: "",
  });
  const [errors, setErrors] = useState<ReportFormErrors>({});

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = useMutation<void, Error, ReportSubmission>({
    mutationFn: (payload) => base44.entities.CommunityReport.create(payload),
    onSuccess: () => {
      toast.success("Report submitted. Thank you for keeping prices honest.");
      setForm({
        report_type: "price_inaccuracy",
        product_name: "",
        vendor_name: "",
        market_name: "",
        reported_price: "",
        observed_price: "",
        note: "",
      });
      setErrors({});
      onCreated?.();
    },
    onError: () => toast.error("Could not send that report. Please try again."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors: ReportFormErrors = {};
    if (!form.market_name) nextErrors.market_name = "Choose the market where you saw this.";
    if (form.note.trim().length < 10) nextErrors.note = "Describe what you saw in at least 10 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submit.mutate({
      report_type: form.report_type,
      product_name: form.product_name.trim(),
      vendor_name: form.vendor_name.trim(),
      market_name: form.market_name,
      city: marketByName(form.market_name)?.city ?? "",
      reported_price: form.reported_price ? Number(form.reported_price) : undefined,
      observed_price: form.observed_price ? Number(form.observed_price) : undefined,
      note: form.note.trim(),
      status: "open",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold">Submit a report</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Reports go to the review queue. Please do not include personal details about vendors.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <Label className="text-xs font-semibold text-muted-foreground">What went wrong?</Label>
          <Select value={form.report_type} onValueChange={(value) => update("report_type", value)}>
            <SelectTrigger className="mt-1.5 h-11 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPORT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="product_name" className="text-xs font-semibold text-muted-foreground">
              Product (optional)
            </Label>
            <Input
              id="product_name"
              value={form.product_name}
              onChange={(event) => update("product_name", event.target.value)}
              placeholder="Tomatoes"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="vendor_name" className="text-xs font-semibold text-muted-foreground">
              Vendor (optional)
            </Label>
            <Input
              id="vendor_name"
              value={form.vendor_name}
              onChange={(event) => update("vendor_name", event.target.value)}
              placeholder="Aling Baby Gulay"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs font-semibold text-muted-foreground">Market</Label>
          <Select value={form.market_name} onValueChange={(value) => update("market_name", value)}>
            <SelectTrigger className="mt-1.5 h-11 rounded-xl">
              <SelectValue placeholder="Choose a market" />
            </SelectTrigger>
            <SelectContent>
              {MARKET_NAMES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.market_name && <p className="mt-1.5 text-[11px] font-semibold text-destructive">{errors.market_name}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="reported_price" className="text-xs font-semibold text-muted-foreground">
              Price on the site (₱)
            </Label>
            <Input
              id="reported_price"
              type="number"
              min="0"
              step="0.25"
              value={form.reported_price}
              onChange={(event) => update("reported_price", event.target.value)}
              placeholder="68"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="observed_price" className="text-xs font-semibold text-muted-foreground">
              Price at the stall (₱)
            </Label>
            <Input
              id="observed_price"
              type="number"
              min="0"
              step="0.25"
              value={form.observed_price}
              onChange={(event) => update("observed_price", event.target.value)}
              placeholder="75"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="note" className="text-xs font-semibold text-muted-foreground">
            What did you see?
          </Label>
          <Textarea
            id="note"
            value={form.note}
            onChange={(event) => update("note", event.target.value)}
            placeholder="e.g. the stall now sells tomatoes at ₱75 per kilo and the listed price is two weeks old."
            className="mt-1.5 min-h-[92px] rounded-xl text-sm"
          />
          {errors.note && <p className="mt-1.5 text-[11px] font-semibold text-destructive">{errors.note}</p>}
        </div>

        <Button type="submit" className="w-full rounded-full" disabled={submit.isPending}>
          <Send className="mr-1.5 h-4 w-4" /> {submit.isPending ? "Sending…" : "Send report"}
        </Button>
      </div>
    </form>
  );
}