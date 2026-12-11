import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createProduct, fetchCategories, fetchMyStalls } from "@/lib/priceApi";
import PageHeader from "@/components/app/PageHeader";
import VendorGate from "@/components/vendor/VendorGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authed/vendor/submit")({
	head: () => ({
		meta: [
			{ title: "Add a Product — PresyongBayan" },
			{
				name: "description",
				content:
					"List a product on one of your stalls for administrator review.",
			},
		],
	}),
	component: () => (
		<VendorGate>
			<AddProductForm />
		</VendorGate>
	),
});

const selectClass =
	"mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm";
const EMPTY = {
	stallId: "",
	categoryId: "",
	name: "",
	brand: "",
	packageSize: "1",
	unit: "kg",
	price: "",
};

function AddProductForm() {
	const queryClient = useQueryClient();
	const { data: stalls = [] } = useQuery({
		queryKey: ["my-stalls"],
		queryFn: fetchMyStalls,
	});
	const { data: categories = [] } = useQuery({
		queryKey: ["categories"],
		queryFn: fetchCategories,
	});
	const [form, setForm] = useState(EMPTY);
	const [done, setDone] = useState<string | null>(null);

	const set = (key: string, value: string) =>
		setForm((prev) => ({ ...prev, [key]: value }));

	const add = useMutation({
		mutationFn: createProduct,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["prices"] });
			queryClient.invalidateQueries({ queryKey: ["my-products"] });
			setDone(form.name);
			toast.success("Product submitted for review");
		},
		onError: (error: Error) => toast.error(error.message),
	});

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!form.stallId)
			return toast.error("Choose a stall (add one in the Vendor Hub first)");
		if (!form.categoryId) return toast.error("Choose a category");
		if (!Number(form.price) || Number(form.price) <= 0)
			return toast.error("Enter a price greater than zero");
		add.mutate({
			stallId: Number(form.stallId),
			categoryId: Number(form.categoryId),
			name: form.name.trim(),
			brand: form.brand.trim(),
			packageSize: Number(form.packageSize) || 1,
			unit: form.unit.trim(),
			currentPrice: Number(form.price),
			isAvailable: true,
		});
	};

	return (
		<>
			<PageHeader
				eyebrow="Vendor workspace"
				title="Add a product"
				description="List a product on one of your stalls. An administrator reviews it before it appears on the Compare page."
			/>
			<div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
				<div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
					{done ? (
						<div className="py-6 text-center">
							<span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F4EB] text-[#1B5B3B]">
								<CheckCircle2 className="h-6 w-6" strokeWidth={1.8} />
							</span>
							<h2 className="mt-5 text-xl font-bold">Submitted for review</h2>
							<p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
								{done} is now Pending Review.
							</p>
							<div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
								<Button asChild className="rounded-full">
									<Link to="/vendor/history">View history</Link>
								</Button>
								<Button
									variant="outline"
									className="rounded-full"
									onClick={() => {
										setDone(null);
										setForm({ ...EMPTY, stallId: form.stallId });
									}}
								>
									Add another
								</Button>
							</div>
						</div>
					) : (
						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<Label className="text-xs font-semibold text-muted-foreground">
									Stall
								</Label>
								<select
									className={selectClass}
									value={form.stallId}
									onChange={(e) => set("stallId", e.target.value)}
								>
									<option value="">Choose a stall</option>
									{stalls.map((s) => (
										<option key={s.id} value={s.id}>
											{s.stallName}
										</option>
									))}
								</select>
								{stalls.length === 0 && (
									<p className="mt-1.5 text-[11px] text-muted-foreground">
										No stalls yet.{" "}
										<Link to="/vendor-hub" className="font-semibold underline">
											Add one in the Vendor Hub
										</Link>
										.
									</p>
								)}
							</div>

							<div>
								<Label className="text-xs font-semibold text-muted-foreground">
									Category
								</Label>
								<select
									className={selectClass}
									value={form.categoryId}
									onChange={(e) => set("categoryId", e.target.value)}
								>
									<option value="">Choose a category</option>
									{categories.map((c) => (
										<option key={c.id} value={c.id}>
											{c.name}
										</option>
									))}
								</select>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div>
									<Label className="text-xs font-semibold text-muted-foreground">
										Product name
									</Label>
									<Input
										className="mt-1.5 h-11 rounded-xl"
										value={form.name}
										required
										onChange={(e) => set("name", e.target.value)}
										placeholder="Regular Rice"
									/>
								</div>
								<div>
									<Label className="text-xs font-semibold text-muted-foreground">
										Brand (optional)
									</Label>
									<Input
										className="mt-1.5 h-11 rounded-xl"
										value={form.brand}
										onChange={(e) => set("brand", e.target.value)}
									/>
								</div>
							</div>

							<div className="grid gap-4 sm:grid-cols-3">
								<div>
									<Label className="text-xs font-semibold text-muted-foreground">
										Package size
									</Label>
									<Input
										className="mt-1.5 h-11 rounded-xl"
										type="number"
										min="0"
										step="0.01"
										value={form.packageSize}
										onChange={(e) => set("packageSize", e.target.value)}
										required
									/>
								</div>
								<div>
									<Label className="text-xs font-semibold text-muted-foreground">
										Unit
									</Label>
									<Input
										className="mt-1.5 h-11 rounded-xl"
										value={form.unit}
										required
										onChange={(e) => set("unit", e.target.value)}
										placeholder="kg, pc, L"
									/>
								</div>
								<div>
									<Label className="text-xs font-semibold text-muted-foreground">
										Price (₱)
									</Label>
									<Input
										className="mt-1.5 h-11 rounded-xl"
										type="number"
										min="0"
										step="0.25"
										value={form.price}
										required
										onChange={(e) => set("price", e.target.value)}
										placeholder="52.00"
									/>
								</div>
							</div>

							<Button
								type="submit"
								className="w-full rounded-full"
								disabled={add.isPending}
							>
								{add.isPending ? "Submitting…" : "Submit product for review"}
							</Button>
						</form>
					)}
				</div>
			</div>
		</>
	);
}
