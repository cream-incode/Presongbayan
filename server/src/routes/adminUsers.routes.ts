import { Router } from "express";
import type { ResultSetHeader } from "mysql2";
import { db } from "../config/db";
// TODO: swap this for your real admin-only middleware, i need to see your auth file to get the name right
import { requireAuth } from "../middleware/auth"; // adjust the path to where your auth file lives

const router = Router();
router.use(requireAuth("admin")); // only admin tokens get past this, real gate for every route below

// all 3 account tables in one list
router.get("/", async (_req, res) => {
	try {
		const [rows] = await db.query(`
			SELECT id, 'admin' AS role, full_name AS name, email,
			       'active' AS status, NULL AS approvalStatus, created_at AS createdAt
			FROM admin
			UNION ALL
			SELECT id, 'vendor', full_name, email, account_status, approval_status, created_at
			FROM vendor
			UNION ALL
			SELECT id, 'customer', full_name, email, account_status, NULL, created_at
			FROM customer
			ORDER BY createdAt DESC
		`);
		res.json(rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ message: "Could not load users." });
	}
});

// whitelist because table names can't be ? params, this blocks sql injection
const TABLES: Record<string, string> = {
	vendor: "vendor",
	customer: "customer",
};

router.patch("/:role/:id/status", async (req, res) => {
	const table = TABLES[req.params.role]; // undefined for admin or junk
	const { status } = req.body;
	if (!table)
		return res
			.status(400)
			.json({ message: "This account type can't be suspended." });
	if (status !== "active" && status !== "suspended")
		return res.status(400).json({ message: "Invalid status." });

	try {
		const [result] = await db.query<ResultSetHeader>(
			`UPDATE ${table} SET account_status = ? WHERE id = ?`,
			[status, req.params.id],
		);
		if (result.affectedRows === 0)
			return res.status(404).json({ message: "User not found." });
		res.json({ ok: true });
	} catch (err) {
		console.error(err);
		res.status(500).json({ message: "Could not update status." });
	}
});

export default router;
