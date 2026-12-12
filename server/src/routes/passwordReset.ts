import crypto from "node:crypto";
import express, { type Request, type Response } from "express";
import bcrypt from "bcrypt";
import rateLimit from "express-rate-limit";
import nodemailer from "nodemailer";
import type { RowDataPacket } from "mysql2/promise";
import { db } from "../config/db";  // your existing mysql2/promise pool (drop the ".js" if your project is CommonJS)

const router = express.Router();
const TOKEN_TTL_MINUTES = 30;

// fixed list, so a table name is never taken from user input
const ACCOUNT_TABLES = ["customer", "vendor", "admin"] as const;
type AccountTable = (typeof ACCOUNT_TABLES)[number];

interface Account {
	table: AccountTable;
	id: number;
}
interface IdRow extends RowDataPacket {
	id: number;
}
interface ResetRow extends RowDataPacket {
	id: number;
	account_type: string;
	account_id: number;
}
interface ForgotBody {
	email?: unknown;
}
interface ResetBody {
	token?: unknown;
	newPassword?: unknown;
}

const isAccountTable = (v: string): v is AccountTable =>
	(ACCOUNT_TABLES as readonly string[]).includes(v);

const sha256 = (value: string): string =>
	crypto.createHash("sha256").update(value).digest("hex");

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 5,
	standardHeaders: true,
	legacyHeaders: false,
	message: { message: "Too many attempts. Please try again later." },
});

const mailer = process.env.SMTP_HOST
	? nodemailer.createTransport({
			host: process.env.SMTP_HOST,
			port: Number(process.env.SMTP_PORT ?? 587),
			auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
		})
	: null;

async function sendResetEmail(to: string, link: string): Promise<void> {
	if (!mailer) {
		console.log(`[dev] password reset link for ${to}: ${link}`); // no SMTP yet: copy the link from the console
		return;
	}
	await mailer.sendMail({
		from: process.env.MAIL_FROM,
		to,
		subject: "Reset your PresyongBayan password",
		text: `Use this link to set a new password (valid for ${TOKEN_TTL_MINUTES} minutes):\n\n${link}\n\nIf you didn't request this, you can ignore this email.`,
	});
}

// looks through customer, vendor, then admin and returns the first account with that email
async function findAccount(email: string): Promise<Account | null> {
	for (const table of ACCOUNT_TABLES) {
		const [rows] = await db.query<IdRow[]>(
			`SELECT id FROM \`${table}\` WHERE email = ? LIMIT 1`,
			[email],
		);
		if (rows[0]) return { table, id: rows[0].id };
	}
	return null;
}

// POST /api/auth/forgot-password  { email }
router.post(
	"/forgot-password",
	limiter,
	async (req: Request, res: Response) => {
		const body = (req.body ?? {}) as ForgotBody;
		const email = String(body.email ?? "")
			.trim()
			.toLowerCase();

		// Same answer whether or not the account exists, sent before any work is done.
		res.json({
			message:
				"If an account exists with that email, a reset link has been sent.",
		});

		try {
			if (!email) return;
			const account = await findAccount(email);
			if (!account) return;

			const token = crypto.randomBytes(32).toString("hex");

			// cancel any older unused links for this account
			await db.query(
				"UPDATE password_reset SET used_at = NOW() WHERE account_type = ? AND account_id = ? AND used_at IS NULL",
				[account.table, account.id],
			);
			await db.query(
				`INSERT INTO password_reset (account_type, account_id, token_hash, expires_at)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ${TOKEN_TTL_MINUTES} MINUTE))`,
				[account.table, account.id, sha256(token)],
			);

			await sendResetEmail(
				email,
				`${process.env.APP_URL}/reset-password?token=${token}`,
			);
		} catch (err) {
			console.error("forgot-password failed:", err);
		}
	},
);

// POST /api/auth/reset-password  { token, newPassword }
router.post("/reset-password", limiter, async (req: Request, res: Response) => {
	const { token, newPassword } = (req.body ?? {}) as ResetBody;

	if (typeof token !== "string" || !token) {
		res
			.status(400)
			.json({ message: "This reset link is invalid or has expired." });
		return;
	}
	if (typeof newPassword !== "string" || newPassword.length < 8) {
		res
			.status(400)
			.json({ message: "Password must be at least 8 characters." });
		return;
	}

	const conn = await db.getConnection();
	try {
		await conn.beginTransaction();

		const [rows] = await conn.query<ResetRow[]>(
			`SELECT id, account_type, account_id FROM password_reset
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
       FOR UPDATE`,
			[sha256(token)],
		);
		const reset = rows[0];

		if (!reset || !isAccountTable(reset.account_type)) {
			await conn.rollback();
			res
				.status(400)
				.json({ message: "This reset link is invalid or has expired." });
			return;
		}

		const hash = await bcrypt.hash(newPassword, 12);
		await conn.query(
			`UPDATE \`${reset.account_type}\` SET password_hash = ? WHERE id = ?`,
			[hash, reset.account_id],
		);
		await conn.query(
			"UPDATE password_reset SET used_at = NOW() WHERE account_type = ? AND account_id = ? AND used_at IS NULL",
			[reset.account_type, reset.account_id],
		);

		await conn.commit();
		res.json({ message: "Password updated." });
	} catch (err) {
		await conn.rollback().catch(() => {});
		console.error("reset-password failed:", err);
		res
			.status(500)
			.json({ message: "Something went wrong. Please try again." });
	} finally {
		conn.release();
	}
});

export default router;
