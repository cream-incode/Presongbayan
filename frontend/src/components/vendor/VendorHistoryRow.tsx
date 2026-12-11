import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cancelPriceUpdate, editPriceUpdate } from "@/lib/priceApi";
import { peso, shortDate } from "@/lib/format";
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

	const canChange = record.kind === "price" && record.status === "pending";
	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ["prices"] });

	const saveEdit = useMutation({
		mutationFn: () => editPriceUpdate(record.ref_id, Number(price)),
		onSuccess: () => {
			invalidate();
			setEditing(false);
			toast.success("Price updated");
		},
		onError: (error: Error) => toast.error(error.message),
	});

	const remove = useMutation({
		mutationFn: () => cancelPriceUpdate(record.ref_id),
		onSuccess: () => {
			invalidate();
			toast.success("Submission cancelled");
		},
		onError: (error: Error) => toast.error(error.message),
	});

	return (
		<div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
			<div className="min-w-0 flex-1">
				<p className="text-sm font-semibold">
					{record.product_name}
					<span className="ml-2 text-[10px] font-medium uppercase text-muted-foreground">
						{record.kind === "product" ? "New listing" : "Price change"}
					</span>
				</p>
				<p className="text-[11px] text-muted-foreground">
					{record.market_name} · submitted {shortDate(record.submitted_date)}
				</p>
				{record.review_note && (
					<p className="mt-1.5 rounded-lg bg-[hsl(var(--ivory))] px-2.5 py-1.5 text-[11px] text-muted-foreground">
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

				{canChange && (
					<>
						<Dialog open={editing} onOpenChange={setEditing}>
							<DialogTrigger asChild>
								<Button
									size="icon"
									variant="outline"
									className="h-8 w-8 rounded-full"
									aria-label="Edit price"
								>
									<Pencil className="h-3.5 w-3.5" />
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-md">
								<DialogHeader>
									<DialogTitle>Change the proposed price</DialogTitle>
									<DialogDescription>
										It stays pending until an administrator reviews it.
									</DialogDescription>
								</DialogHeader>
								<div className="py-2">
									<Label className="text-xs font-semibold text-muted-foreground">
										Price (₱)
									</Label>
									<Input
										type="number"
										min="0"
										step="0.25"
										value={price}
										onChange={(e) => setPrice(e.target.value)}
										className="mt-1.5 h-10 rounded-xl"
									/>
								</div>
								<DialogFooter>
									<Button
										variant="outline"
										className="rounded-full"
										onClick={() => setEditing(false)}
									>
										Cancel
									</Button>
									<Button
										className="rounded-full"
										onClick={() => saveEdit.mutate()}
										disabled={saveEdit.isPending}
									>
										{saveEdit.isPending ? "Saving…" : "Save"}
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
									Cancel it
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="rounded-full"
									onClick={() => setConfirming(false)}
								>
									No
								</Button>
							</div>
						) : (
							<Button
								size="icon"
								variant="ghost"
								className="h-8 w-8 rounded-full text-muted-foreground hover:text-[#8E3B31]"
								aria-label="Cancel submission"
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
