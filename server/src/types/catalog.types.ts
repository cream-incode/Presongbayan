import { ReviewStatus } from "./priceUpdate.types"; // the pending/approved/rejected type from the price updates module. we need it to describe a product's latest price submission.

// the reliability labels the Compare page can show. 'unverified' isn't here on purpose, because a product nobody has reviewed never reaches the catalog.
export const RELIABILITY_STATES = [
	"verified",
	"pending_review",
	"needs_update",
	"outdated",
] as const; // "as const" makes TypeScript treat these as exact words, not just any string. we also reuse this list to validate the request.
export type ReliabilityState = (typeof RELIABILITY_STATES)[number]; // turns that list into a type, so a typo like 'verifed' is a compile error.

// the sort choices the page can ask for. same trick as above, one list that gives us both the type and the validation.
export const SORT_OPTIONS = [
	"name_asc",
	"price_asc",
	"price_desc",
	"updated_desc",
] as const; // name_asc is the default, price_asc is "Lowest price first".
export type SortOption = (typeof SORT_OPTIONS)[number]; // the type version of the list.

// what a customer sees for one approved product. id, name, price and unit use the same names as the Product type in your data/ingredients.ts.
export interface CatalogProduct {
	id: number; // the product's id.
	name: string; // product_name, like "Regular Rice".
	brand: string; // empty string if the vendor left it blank.
	packageSize: number; // how much is in one pack. a decimal in the db, so we turn it into a number.
	unit: string; // unit for that size, like kg or piece.
	price: number; // the live price (current_price). it only changes when an admin approves.
	isAvailable: boolean; // true means in stock.
	categoryId: number; // joined from product_category.
	categoryName: string; // like "Vegetables".
	stallId: number; // which stall sells it.
	stallName: string; // the stall's label.
	marketId: number; // which market the stall is in.
	marketName: string; // the market's name.
	marketLocation: string; // where the market is.
	vendorName: string; // the vendor who sells it. the Compare page shows this on every row.
	lastUpdated: string; // when the row last changed for any reason.
	priceUpdatedAt: string; // when the price was last confirmed by an admin. this is the date the page should show as "last update".
	reliabilityState: ReliabilityState; // verified, pending_review, needs_update or outdated. we work it out on the server.
}

// what the repository gives back. it's a CatalogProduct without the reliability label, plus the raw status of the latest price submission that the label is worked out from.
export interface CatalogRecord extends Omit<
	CatalogProduct,
	"reliabilityState"
> {
	latestUpdateStatus: ReviewStatus | null; // status of the newest price submission, or null if the product never had one.
}

// the filters a request can use. every field is optional.
export interface ProductFilters {
	id?: number; // used by the single-product lookup.
	categoryId?: number; // only products in this category.
	marketId?: number; // only products sold in this market.
	search?: string; // part of the product name.
	availableOnly?: boolean; // true hides out-of-stock products.
	sort?: SortOption; // how to order the list.
	reliability?: ReliabilityState; // only products with this label.
}

// ISP: the catalog only reads. one method, no create or delete.
export interface IApprovedProductReader {
	findApproved(filters: ProductFilters): Promise<CatalogRecord[]>; // approved products from approved vendors, matching the filters.
}

// small shapes for the dropdown and the category chips.
export interface Market {
	id: number; // market id, used as ?marketId=.
	name: string; // market_name.
	location: string; // where it is.
}

export interface Category {
	id: number; // category id, used as ?categoryId=.
	name: string; // category_name.
}

// ISP: two separate one-method interfaces, so a class that only needs markets isn't forced to know about categories.
export interface IMarketReader {
	findMarkets(): Promise<Market[]>; // every market, A to Z.
}

export interface ICategoryReader {
	findCategories(): Promise<Category[]>; // every category, A to Z.
}
