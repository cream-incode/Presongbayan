import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { db } from "../config/db";

type ItemData = Record<string, unknown>;

export class MySqlShoppingItemRepository {
	async list(customerId: number) {
		const [rows] = await db.query<RowDataPacket[]>(
			"SELECT * FROM shopping_item WHERE owner_id = ? AND owner_role = 'customer' ORDER BY id DESC",
			[customerId],
		);
		return rows.map((row) => ({
			...(typeof row.data === "string" ? JSON.parse(row.data) : row.data),
			id: String(row.id),
			created_date: row.created_at,
		}));
	}

	async create(customerId: number, data: ItemData) {
		const [result] = await db.query<ResultSetHeader>(
			"INSERT INTO shopping_item (owner_id, owner_role, data) VALUES (?, 'customer', ?)",
			[customerId, JSON.stringify(data)],
		);
		return { ...data, id: String(result.insertId) };
	}

	async update(customerId: number, id: string, changes: ItemData) {
		const item = (await this.list(customerId)).find((i) => i.id === id);
		if (!item) return null;
		const { id: _id, created_date, ...data } = { ...item, ...changes };
		await db.query(
			"UPDATE shopping_item SET data = ? WHERE id = ? AND owner_id = ?",
			[JSON.stringify(data), id, customerId],
		);
		return { ...data, id };
	}

	async remove(customerId: number, id: string) {
		await db.query(
			"DELETE FROM shopping_item WHERE id = ? AND owner_id = ? AND owner_role = 'customer'",
			[id, customerId],
		);
	}
}
