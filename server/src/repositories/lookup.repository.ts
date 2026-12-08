import { RowDataPacket } from "mysql2/promise"; // the type for select rows.
import { db } from "../config/db"; // your pool.
import {
	Category,
	ICategoryReader,
	IMarketReader,
	Market,
} from "../types/catalog.types"; // our types and the two small interfaces.

// SRP: only the sql for the market and category lists. one class can follow both interfaces because they're both just reading.
export class MySqlLookupRepository implements IMarketReader, ICategoryReader {
	async findMarkets(): Promise<Market[]> {
		const [rows] = await db.query<RowDataPacket[]>(
			"SELECT id, market_name, location FROM market ORDER BY market_name ASC",
		); // gets every market, A to Z. no ? needed because there's no user input in this query.
		return rows.map((row) => ({
			id: row.id,
			name: row.market_name,
			location: row.location,
		})); // renames market_name to name so it matches the frontend style.
	}

	async findCategories(): Promise<Category[]> {
		const [rows] = await db.query<RowDataPacket[]>(
			"SELECT id, category_name FROM product_category ORDER BY category_name ASC",
		); // gets every category, A to Z.
		return rows.map((row) => ({ id: row.id, name: row.category_name })); // category_name becomes name.
	}
}
