import { api } from "@/lib/api"; // your fetch helper that adds the token. it's the same one AuthContext uses, and it already puts /api in front of the path.
import { CATEGORY_LABELS } from "@/lib/catalog"; // slug -> label map ("rice" -> "Rice & grains"). we flip it to go from our server's category name back to the slug.

// ---- what our server sends -------------------------------------------------

// one approved product from GET /api/catalog/products.
export interface ServerProduct {
	id: number; // the product's id.
	name: string; // like "Regular Rice".
	unit: string; // like "kg".
	price: number; // the live price.
	isAvailable: boolean; // in stock or not.
	categoryName: string; // like "Rice & grains".
	marketName: string; // the market the stall is in.
	marketLocation: string; // the market's location text. we show it as the city.
	vendorName: string; // who sells it.
	lastUpdated: string; // when the row last changed.
	priceUpdatedAt: string; // when an admin last confirmed the price.
	reliabilityState: "verified" | "pending_review" | "needs_update" | "outdated"; // worked out on the server.
}

// one row of the admin queue from GET /api/admin/submissions.
export interface ServerSubmission {
	id: string; // "product-7" or "price-4".
	kind: "product" | "price"; // new listing or price change.
	refId: number; // the real id, used when reviewing.
	productName: string; // the product's name.
	vendorName: string; // who submitted it.
	marketName: string; // the stall's market.
	city: string; // the market's location text.
	unit: string; // the product's unit.
	price: number; // the submitted price.
	currentPrice: number; // the live price.
	status: "pending" | "needs_update" | "approved" | "rejected"; // review state.
	reviewNote: string | null; // the admin's note.
	submittedAt: string; // when it was sent.
	reviewedAt: string | null; // when it was last decided.
}

// ---- what your existing components expect (the PriceRecord shape) ----------

export interface PriceRecord {
	id: string | number; // the list key.
	product_id: string; // a slug of the product name. it's how records for "the same product" get grouped across vendors.
	product_name: string; // shown on the cards.
	category: string; // slug like "rice". it matches your CATEGORY_LABELS keys.
	emoji: string; // the little icon next to the name.
	vendor_name: string; // who sells it.
	market_name: string; // where.
	city: string; // city text.
	price: number; // the price.
	unit: string; // like "per kg".
	status: string; // verified, pending, needs_update or outdated. these are the keys ReliabilityBadge knows.
	last_updated: string; // the date the page shows as "updated".
	submitted_date: string; // when it was submitted.
	review_note: string; // the admin's note, or "".
	is_available?: boolean; // in stock or not.
	kind?: "product" | "price"; // only on admin queue rows. tells the review call which table to touch.
	ref_id?: number; // only on admin queue rows. the real id for the review call.
	current_price?: number; // only on admin queue rows. the live price.
}

// ---- small helpers ----------------------------------------------------------

// "Regular Rice" -> "regular-rice". our server has no generic product, so this slug is how the page knows two vendors sell the same thing.
const slugify = (name: string) =>
	name
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, ""); // lowercases, turns every run of odd characters into one dash, then trims dashes off the ends.

// "Rice & grains" -> "rice". it looks through your CATEGORY_LABELS for the label that matches. unknown names fall back to "pantry" so nothing breaks.
const categorySlug = (categoryName: string) =>
	Object.entries(CATEGORY_LABELS as Record<string, string>).find(
		([, label]) => label === categoryName,
	)?.[0] ?? "pantry";

// fallback icons per category, because our database doesn't store emojis.
const EMOJI: Record<string, string> = {
	rice: "🌾",
	meat: "🥩",
	poultry: "🍗",
	seafood: "🐟",
	vegetables: "🥬",
	pantry: "🫙",
};

// your pages show units like "per kg", but vendors may type just "kg". this adds the "per " when it's missing.
const asPerUnit = (unit: string) =>
	/^per\s/i.test(unit) ? unit : `per ${unit}`;

// the server's reliability words -> the keys your ReliabilityBadge uses. only pending_review is spelled differently.
const STATUS_FROM_SERVER: Record<ServerProduct["reliabilityState"], string> = {
	verified: "verified",
	pending_review: "pending",
	needs_update: "needs_update",
	outdated: "outdated",
};

// ---- public prices (Compare page, markets, shopping, and so on) -------------

function toPublicRecord(p: ServerProduct): PriceRecord {
	const category = categorySlug(p.categoryName); // slug for the filter chips.
	return {
		id: p.id,
		product_id: slugify(p.name), // same product name = same group.
		product_name: p.name,
		category,
		emoji: EMOJI[category] ?? "🛒", // icon by category.
		vendor_name: p.vendorName,
		market_name: p.marketName,
		city: p.marketLocation,
		price: p.price,
		unit: asPerUnit(p.unit),
		status: STATUS_FROM_SERVER[p.reliabilityState] ?? "unverified", // falls back to unverified if the server ever sends a new word.
		last_updated: p.priceUpdatedAt, // the date an admin last confirmed the price, which is what "updated" should mean.
		submitted_date: p.lastUpdated,
		review_note: "", // public records don't carry notes.
		is_available: p.isAvailable,
	};
}

// gets every approved price. the server already sorts them, cheapest first.
export async function fetchPublicPrices(): Promise<PriceRecord[]> {
	const data = await api<{ products: ServerProduct[] }>(
		"/catalog/products?sort=price_asc",
	);
	return data.products.map(toPublicRecord);
}

// builds the "products" list your pages use (one entry per product name) out of the price records.
export function toProducts(records: PriceRecord[]) {
	const seen = new Map<
		string,
		{ id: string; name: string; category: string; emoji: string; unit: string }
	>();
	records.forEach((r) => {
		if (!seen.has(r.product_id))
			seen.set(r.product_id, {
				id: r.product_id,
				name: r.product_name,
				category: r.category,
				emoji: r.emoji,
				unit: r.unit,
			});
	});
	return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// ---- admin review queue ------------------------------------------------------

function toQueueRecord(s: ServerSubmission): PriceRecord {
	const category = "pantry"; // the queue doesn't need a real category. the page only reads the fields below.
	return {
		id: s.id, // "price-4" or "product-7" is unique across both kinds.
		product_id: slugify(s.productName), // same grouping as the public records, so the history list lines up.
		product_name: s.productName,
		category,
		emoji: EMOJI[category],
		vendor_name: s.vendorName,
		market_name: s.marketName,
		city: s.city,
		price: s.price,
		unit: asPerUnit(s.unit),
		status: s.status, // pending or needs_update, which ReliabilityBadge already knows.
		last_updated: s.reviewedAt ?? s.submittedAt, // falls back to the submit date when nobody has reviewed it yet.
		submitted_date: s.submittedAt,
		review_note: s.reviewNote ?? "",
		kind: s.kind,
		ref_id: s.refId,
		current_price: s.currentPrice,
	};
}

// gets everything waiting for the admin: new products and price changes in one list.
export async function fetchSubmissionQueue(): Promise<PriceRecord[]> {
	const data = await api<{ submissions: ServerSubmission[] }>(
		"/admin/submissions?status=open",
	);
	return data.submissions.map(toQueueRecord);
}

// your page's three buttons say verified / needs_update / rejected, and the server says approved / needs_update / rejected. this is the only place that translates.
const DECISION_FROM_UI = {
	verified: "approved",
	needs_update: "needs_update",
	rejected: "rejected",
} as const;

export function reviewSubmission(args: {
	kind: "product" | "price"; // which table the submission lives in.
	refId: number; // its real id.
	status: keyof typeof DECISION_FROM_UI; // the button the admin pressed.
	note: string; // the optional note.
}) {
	return api(`/admin/submissions/${args.kind}/${args.refId}`, {
		method: "PATCH",
		body: JSON.stringify({
			decision: DECISION_FROM_UI[args.status],
			note: args.note,
		}), // translates the button into the server's word.
	});
}
// ---- vendor: markets and stalls ---------------------------------------------

export interface Market {
	id: number;
	marketName: string;
	location: string;
}

export interface VendorStall {
	id: number;
	marketId: number;
	vendorId: number;
	stallName: string;
}

// CHECK: I assumed the lookup controller replies { markets: [...] }. If yours differs, change this line.
export async function fetchMarkets(): Promise<Market[]> {
	const data = await api<{ markets: Market[] }>("/catalog/markets");
	return data.markets;
}

// CHECK: I assumed { stalls: [...] }. Open /api/vendor-store/stalls in the Network tab to confirm.
export async function fetchMyStalls(): Promise<VendorStall[]> {
	const data = await api<{ stalls: VendorStall[] }>("/vendor-store/stalls");
	return data.stalls;
}

export function createStall(input: { marketId: number; stallName: string }) {
	return api("/vendor-store/stalls", {
		method: "POST",
		body: JSON.stringify(input), // matches StallInput; the server takes vendorId from the token
	});
}

export function deleteStall(id: number) {
	return api(`/vendor-store/stalls/${id}`, { method: "DELETE" });
}

// ---- vendor: products and price updates ------------------------------------

// returns the first array found in a response, so { products: [...] } or { updates: [...] } both work.
const listOf = <T>(data: unknown): T[] =>
	(Object.values((data ?? {}) as object).find(Array.isArray) as T[]) ?? [];

// the backend says "approved", your badges say "verified".
const UI_STATUS: Record<string, string> = {
	approved: "verified",
	pending: "pending",
	rejected: "rejected",
	needs_update: "needs_update",
};

export interface Category {
	id: number;
	name: string; // CHECK: confirm this name in /api/catalog/categories
}

export interface MyProduct {
	id: number;
	stallId: number;
	categoryId: number;
	name: string;
	brand: string;
	packageSize: number;
	unit: string;
	currentPrice: number;
	isAvailable: boolean;
	approvalStatus: string;
	reviewNote: string | null;
	lastUpdated: string;
}

export async function fetchCategories(): Promise<Category[]> {
	return listOf<Category>(await api("/catalog/categories"));
}

export async function fetchMyProducts(): Promise<MyProduct[]> {
	return listOf<MyProduct>(await api("/vendor-store/products"));
}

export function createProduct(input: {
	stallId: number;
	categoryId: number;
	name: string;
	brand: string;
	packageSize: number;
	unit: string;
	currentPrice: number;
	isAvailable: boolean;
}) {
	return api("/vendor-store/products", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

// CHECK: body names. I assumed productId + proposedPrice (matches product_update.proposed_price).
export function submitPriceUpdate(input: {
	productId: number;
	proposedPrice: number;
}) {
	return api("/price-updates", { method: "POST", body: JSON.stringify(input) });
}

export function editPriceUpdate(id: number, proposedPrice: number) {
	return api(`/price-updates/${id}`, {
		method: "PUT",
		body: JSON.stringify({ proposedPrice }),
	});
}

export function cancelPriceUpdate(id: number) {
	return api(`/price-updates/${id}`, { method: "DELETE" });
}

// One list for the vendor dashboard and history: my products (new listings) + my price changes.
export async function fetchMyRecords(): Promise<PriceRecord[]> {
	const [products, stalls, markets, updates] = await Promise.all([
		fetchMyProducts(),
		fetchMyStalls(),
		fetchMarkets(),
		api("/price-updates/mine").then((d) => listOf<any>(d)),
	]);

	const productById = new Map(products.map((p) => [p.id, p]));
	const marketOf = (stallId: number) => {
		const stall = stalls.find((s) => s.id === stallId);
		return markets.find((m) => m.id === stall?.marketId);
	};

	const fromProducts: PriceRecord[] = products.map((p) => ({
		id: `product-${p.id}`,
		product_id: String(p.id),
		product_name: p.name,
		category: "pantry",
		emoji: "🛒",
		vendor_name: "",
		market_name: marketOf(p.stallId)?.marketName ?? "",
		city: marketOf(p.stallId)?.location ?? "",
		price: p.currentPrice,
		unit: asPerUnit(p.unit),
		status: UI_STATUS[p.approvalStatus] ?? p.approvalStatus,
		last_updated: p.lastUpdated,
		submitted_date: p.lastUpdated,
		review_note: p.reviewNote ?? "",
		kind: "product",
		ref_id: p.id,
	}));

	// CHECK: I read both camelCase and snake_case names because I haven't seen this controller.
	const fromUpdates: PriceRecord[] = updates.map((u) => {
		const productId = Number(u.productId ?? u.product_id);
		const product = productById.get(productId);
		const submitted = u.submittedAt ?? u.submitted_at ?? "";
		return {
			id: `price-${u.id}`,
			product_id: String(productId),
			product_name: u.productName ?? product?.name ?? "Product",
			category: "pantry",
			emoji: "🛒",
			vendor_name: "",
			market_name: product ? (marketOf(product.stallId)?.marketName ?? "") : "",
			city: "",
			price: Number(u.proposedPrice ?? u.proposed_price),
			unit: asPerUnit(product?.unit ?? ""),
			status: UI_STATUS[u.status] ?? u.status,
			last_updated: u.reviewedAt ?? u.reviewed_at ?? submitted,
			submitted_date: submitted,
			review_note: u.reviewNote ?? u.review_note ?? "",
			kind: "price",
			ref_id: Number(u.id),
		};
	});

	return [...fromProducts, ...fromUpdates].sort((a, b) =>
		String(b.submitted_date).localeCompare(String(a.submitted_date)),
	);
}

// ---- admin: vendor account approval -----------------------------------------

export type VendorStatus = "pending" | "approved" | "rejected";

export interface VendorAccount {
	id: number;
	fullName: string;
	email: string;
	createdAt: string;
}

// CHECK: I assumed { vendors: [...] }, which matches vendor.controller.ts.
export async function fetchVendorsByStatus(
	status: VendorStatus,
): Promise<VendorAccount[]> {
	const data = await api<{ vendors: any[] }>(`/vendors?status=${status}`);
	return data.vendors.map((v) => ({
		id: Number(v.id),
		fullName: v.fullName ?? v.full_name ?? "Vendor",
		email: v.email ?? "",
		createdAt: v.createdAt ?? v.created_at ?? "",
	}));
}

export function decideVendor(id: number, status: "approved" | "rejected") {
	return api(`/vendors/${id}/status`, {
		method: "PATCH",
		body: JSON.stringify({ status }),
	});
}
