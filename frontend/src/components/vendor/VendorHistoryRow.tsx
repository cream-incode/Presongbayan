import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { isoDaysAgo, peso, shortDate } from "@/lib/format";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function VendorHistoryRow({ record }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [price, setPrice] = useState(String(record.price));
  const [unit, setUnit] = useState(record.unit ?? "");
  const canManage = ["pending", "needs_update", "verified"].includes(
    String(record.status ?? "").toLowerCase()
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["prices"] });

  const handleSaveEdit = () => {
    const nextPrice = Number(price);
    if (price.trim() === "" || !Number.isFinite(nextPrice) || nextPrice <= 0) {
      toast.error("Enter a valid price greater than zero");
      return;
    }
    if (!unit.trim()) {
      toast.error("Enter the price unit");
      return;
    }
    saveEdit.mutate();
  };

  const saveEdit = useMutation({
    mutationFn: () =>
      base44.entities.PriceRecord.update(record.id, {
        price: Number(price),
        unit: unit.trim(),
        status: "pending",
        last_updated: isoDaysAgo(0),
        submitted_date: isoDaysAgo(0),
        review_note: "",
      }),
    onSuccess: () => {
      invalidate();
      setEditing(false);
      toast.success("Updated and sent back for review");
    },
    onError: () => toast.error("Could not update that price."),
  });

  const remove = useMutation({
    mutationFn: () => base44.entities.PriceRecord.delete(record.id),
    onSuccess: () => {
      invalidate();
      toast.success("Submission removed");
    },
    onError: () => toast.error("Could not remove that submission."),
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{record.product_name}</p>
        <p className="text-[11px] text-muted-foreground">
          {record.market_name} · submitted {shortDate(record.submitted_date)} · updated{" "}
          {shortDate(record.last_updated)}
        </p>
        {record.review_note && (
          <p className="mt-1.5 rounded-lg bg-[hsl(var(--ivory))] px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Reviewer: {record.review_note}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-bold text-primary">{peso(record.price)}</p>
          <p className="text-[10px] text-muted-foreground">{record.unit}</p>
        </div>
        <ReliabilityBadge status={record.status} />

        {canManage && (
          <>
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogTrigger asChild>
            <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" aria-label="Edit price">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Update this price</DialogTitle>
              <DialogDescription>
                Saving sends the record back to Pending Review so an administrator can re-check it.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Price (₱)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.25"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="mt-1.5 h-10 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-muted-foreground">Unit</Label>
                <Input
                  value={unit}
                  onChange={(event) => setUnit(event.target.value)}
                  className="mt-1.5 h-10 rounded-xl"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" className="rounded-full" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button
                className="rounded-full"
                onClick={handleSaveEdit}
                disabled={
                  saveEdit.isPending ||
                  price.trim() === "" ||
                  !Number.isFinite(Number(price)) ||
                  Number(price) <= 0 ||
                  !unit.trim()
                }
              >
                {saveEdit.isPending ? "Saving…" : "Save and resubmit"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
          {confirming ? (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="destructive"
              className="rounded-full"
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
            >
              Delete
            </Button>
            <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setConfirming(false)}>
              No
            </Button>
          </div>
        ) : (
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-[#8E3B31]"
            aria-label="Delete submission"
            onClick={() => setConfirming(true)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
          </>
        )}
      </div>
    </div>
  );
}