import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { RowDataPacket } from "mysql2";
import { db } from "../config/db"; // needed for the suspended check

export const requireAuth =
	(...allowed: string[]) =>
	async (req: Request, res: Response, next: NextFunction) => {
		// async now because we hit the db
		const header = req.headers.authorization;
		const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
		if (!token) return res.status(401).json({ message: "No token provided." });

		try {
			const payload = jwt.verify(token, process.env.JWT_SECRET as string) as {
				id: number;
				role: string;
			};
			if (allowed.length && !allowed.includes(payload.role)) {
				return res
					.status(403)
					.json({ message: "You don't have access to this." });
			}

			// admins have no account_status column, so only check vendor and customer
			if (payload.role === "vendor" || payload.role === "customer") {
				const [rows] = await db.query<RowDataPacket[]>(
					`SELECT account_status FROM ${payload.role} WHERE id = ?`, // role comes from our own signed token, not user input
					[payload.id],
				);
				if (!rows[0] || rows[0].account_status === "suspended") {
					return res
						.status(403)
						.json({ message: "This account is suspended." });
				}
			}

			(req as any).user = payload;
			next();
		} catch {
			return res.status(401).json({ message: "Invalid or expired token." });
		}
	};
