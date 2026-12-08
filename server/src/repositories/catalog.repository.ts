import { RowDataPacket } from "mysql2/promise"; // the type for select rows. from the promise version to match your pool.
import { db } from "../config/db"; // your pool from config/db.ts, a named export.
import {
	CatalogRecord,
	IApprovedProductReader,
	ProductFilters,
	SortOption,
} from "../types/catalog.types"; // our types and the interface this class follows.

// one filter = one rule. "applies" says if the request used it, "sql" is the fixed condition text, and "param" gives the value for the ?.
type FilterRule = {
	applies: (filters: ProductFilters) => boolean; // true when the request asked for this filter.
	sql: string; // the condition we add to the WHERE. it's always our own text, never anything from the user.
	param?: (filters: ProductFilters) => unknown; // the value that fills the ?. a rule with no ? doesn't need one.
};

// OCP: to add a new filter later, add a rule here. the query builder below doesn't change.
const FILTER_RULES: FilterRule[] = [
	{ applies: (f) => f.id !== undefined, sql: "p.id = ?", param: (f) => f.id }, // one specific product.
	{
		applies: (f) => f.categoryId !== undefined,
		sql: "p.category_id = ?",
		param: (f) => f.categoryId,
	}, // one category.
	{
		applies: (f) => f.marketId !== undefined,
		sql: "s.market_id = ?",
		param: (f) => f.marketId,
	}, // one market, through the stall.
	{
		applies: (f) => f.search !== undefined,
		sql: "p.product_name LIKE ?",
		param: (f) => `%${f.search}%`,
	}, // the % on both sides means "contains". the value still goes through the ?, so it's safe from SQL injection.
	{ applies: (f) => f.availableOnly === true, sql: "p.is_available = 1" }, // hides out-of-stock products. no value needed.
];

// OCP again: to add a sort option, add a line here and in SORT_OPTIONS. the values are our own fixed text, so nothing from the user ever lands inside the SQL.
const SORTS: Record<SortOption, string> = {
	name_asc: "p.product_name ASC, p.current_price ASC", // the default, A to Z then cheapest.
	price_asc: "p.current_price ASC, p.product_name ASC", // "Lowest price first".
	price_desc: "p.current_price DESC, p.product_name ASC", // "Highest price first".
	updated_desc: "p.price_updated_at DESC, p.product_name ASC", // most recently confirmed prices first.
};

// SRP: this class only reads the approved products from MySQL. the reliability label is NOT worked out here.
export class MySqlCatalogRepository implements IApprovedProductReader {
	async findApproved(filters: ProductFilters): Promise<CatalogRecord[]> {
		const conditions = [
			"p.approval_status = 'approved'",
			"v.approval_status = 'approved'",
		]; // always there. the product must be approved, and so must its vendor.
		const params: unknown[] = []; // the values for the ?s, in the same order as the conditions.

		for (const rule of FILTER_RULES) {
			// goes through every possible filter.
			if (!rule.applies(filters)) continue; // skips the ones the request didn't use.
			conditions.push(rule.sql); // adds the condition text.
			if (rule.param) params.push(rule.param(filters)); // adds its value, if it has one.
		}

		const orderBy = SORTS[filters.sort ?? "name_asc"] ?? SORTS.name_asc; // picks the ORDER BY text. the ?? falls back to the default if the key is somehow missing.

		const [rows] = await db.query<RowDataPacket[]>( // runs the select.
			`SELECT p.id, p.product_name, p.brand, p.package_size, p.unit, p.current_price,
              p.is_available, p.last_updated, p.price_updated_at,
              c.id AS category_id, c.category_name,
              s.id AS stall_id, s.stall_name,
              m.id AS market_id, m.market_name, m.location AS market_location,
              v.full_name AS vendor_name,
              (SELECT u.status FROM product_update u
               WHERE u.product_id = p.id
               ORDER BY u.submitted_at DESC, u.id DESC
               LIMIT 1) AS latest_update_status
       FROM product p
       JOIN product_category c ON p.category_id = c.id
       JOIN stall s ON p.stall_id = s.id
       JOIN market m ON s.market_id = m.id
       JOIN vendor v ON s.vendor_id = v.id
       WHERE ${conditions.join(" AND ")}
       ORDER BY ${orderBy}`, // the JOINs bring in the category, stall, market and vendor. the little sub-select grabs the status of this product's newest price submission, which the reliability label needs. the conditions are joined with AND.
			params, // fills every ? in order.
		);

		return rows.map((row) => ({
			// turns each db row into a CatalogRecord.
			id: row.id, // already named id.
			name: row.product_name, // product_name becomes name, to match your frontend's Product type.
			brand: row.brand ?? "", // NULL becomes ''. the ?? only kicks in for null or undefined.
			packageSize: Number(row.package_size), // DECIMAL comes back from mysql2 as a string, so Number() fixes it.
			unit: row.unit, // no change needed.
			price: Number(row.current_price), // same DECIMAL fix. current_price becomes price.
			isAvailable: Boolean(row.is_available), // MySQL stores 0 or 1, and Boolean() turns that into true or false.
			categoryId: row.category_id, // from the alias in the SELECT.
			categoryName: row.category_name, // from the category JOIN.
			stallId: row.stall_id, // from the alias.
			stallName: row.stall_name, // from the stall JOIN.
			marketId: row.market_id, // from the alias.
			marketName: row.market_name, // from the market JOIN.
			marketLocation: row.market_location, // the alias we made for location.
			vendorName: row.vendor_name, // the alias for the vendor's full_name.
			lastUpdated: row.last_updated, // the datetime as it is.
			priceUpdatedAt: row.price_updated_at, // when an admin last confirmed the price.
			latestUpdateStatus: row.latest_update_status ?? null, // null when the product never had a price submission.
		}));
	}
}
