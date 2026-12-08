import { RowDataPacket, ResultSetHeader } from 'mysql2/promise' // types for select rows and update results. from the promise version to match your pool.
import { db } from '../config/db' // your pool.
import { ISubmissionReader, ISubmissionReviewer, ReviewDecision, Submission, SubmissionKind, SubmissionStatus } from '../types/submission.types' // our types and the two interfaces this class follows.

// the select for brand-new products. both selects return the same columns in the same order, which UNION ALL requires.
const PRODUCT_SELECT = `
  SELECT CONCAT('product-', p.id) AS id, 'product' AS kind, p.id AS ref_id, p.id AS product_id,
         p.product_name, v.full_name AS vendor_name, m.market_name, m.location AS city, p.unit,
         p.current_price AS price, p.current_price AS live_price,
         p.approval_status AS status, p.review_note, p.created_at AS submitted_at, p.reviewed_at
  FROM product p
  JOIN stall s ON p.stall_id = s.id
  JOIN market m ON s.market_id = m.id
  JOIN vendor v ON s.vendor_id = v.id` // CONCAT builds ids like "product-7". the JOINs bring in the market and vendor names.

// the select for price changes. the price is the proposed one, and live_price is what the product costs right now.
const PRICE_SELECT = `
  SELECT CONCAT('price-', u.id) AS id, 'price' AS kind, u.id AS ref_id, p.id AS product_id,
         p.product_name, v.full_name AS vendor_name, m.market_name, m.location AS city, p.unit,
         u.proposed_price AS price, p.current_price AS live_price,
         u.status AS status, u.review_note, u.submitted_at, u.reviewed_at
  FROM product_update u
  JOIN product p ON u.product_id = p.id
  JOIN stall s ON p.stall_id = s.id
  JOIN market m ON s.market_id = m.id
  JOIN vendor v ON u.submitted_by_vendor_id = v.id` // same columns, different tables.

// OCP: to review a new kind of submission later, add an entry here. the review method below doesn't change.
// every UPDATE takes the same four values in the same order: decision, note, adminId, id. so one call works for both kinds.
const REVIEW_SQL: Record<SubmissionKind, string> = {
  product: `UPDATE product
            SET approval_status = ?, review_note = ?, reviewed_by_admin_id = ?, reviewed_at = NOW(),
                price_updated_at = IF(approval_status = 'approved', NOW(), price_updated_at)
            WHERE id = ? AND approval_status IN ('pending', 'needs_update')`, // MySQL reads SET left to right, so by the time price_updated_at is worked out, approval_status already holds the new decision. an approval starts the price's 30-day clock.
  price: `UPDATE product_update
          SET status = ?, review_note = ?, reviewed_by_admin_id = ?, reviewed_at = NOW()
          WHERE id = ? AND status IN ('pending', 'needs_update')`, // only unfinished submissions can be decided, so nobody can review the same one twice.
}

// extra step after an approval. only price changes need it, because it copies the new price into the live product.
const APPLY_SQL: Partial<Record<SubmissionKind, string>> = {
  price: `UPDATE product p
          JOIN product_update u ON u.product_id = p.id
          SET p.current_price = u.proposed_price, p.price_updated_at = NOW()
          WHERE u.id = ?`, // the JOIN lets us read the proposed price and write the live price in one statement.
}

// SRP: only the sql for the admin's unified queue lives here. no rules and no http.
export class MySqlSubmissionRepository implements ISubmissionReader, ISubmissionReviewer {
  async findByStatuses(statuses: SubmissionStatus[]): Promise<Submission[]> {
    const [rows] = await db.query<RowDataPacket[]>( // runs both selects as one list.
      `${PRODUCT_SELECT} WHERE p.approval_status IN (?)
       UNION ALL
       ${PRICE_SELECT} WHERE u.status IN (?)
       ORDER BY submitted_at ASC`, // UNION ALL glues the two lists together. oldest first so the longest-waiting items are on top. the (?) takes a whole array, and mysql2 turns it into 'pending','needs_update'.
      [statuses, statuses] // one array for each select. the statuses were already checked by the service.
    )

    return rows.map((row) => ({ // turns each db row into a Submission.
      id: row.id, // like "price-4".
      kind: row.kind, // product or price.
      refId: row.ref_id, // the real id.
      productId: row.product_id, // the product it's about.
      productName: row.product_name, // product_name becomes productName.
      vendorName: row.vendor_name, // from the vendor JOIN.
      marketName: row.market_name, // from the market JOIN.
      city: row.city, // the market's location text.
      unit: row.unit, // no change needed.
      price: Number(row.price), // DECIMAL comes back from mysql2 as a string, so Number() fixes it.
      currentPrice: Number(row.live_price), // same fix for the live price.
      status: row.status, // pending, needs_update, approved or rejected.
      reviewNote: row.review_note ?? null, // null when there's no note.
      submittedAt: row.submitted_at, // when it was sent.
      reviewedAt: row.reviewed_at ?? null, // null while nobody has decided.
    }))
  }

  async review(kind: SubmissionKind, refId: number, adminId: number, decision: ReviewDecision, note: string | null): Promise<boolean> {
    const connection = await db.getConnection() // a transaction has to run on ONE connection, so we borrow one from the pool.
    try {
      await connection.beginTransaction() // starts the transaction. nothing is saved for real until commit.

      const [result] = await connection.query<ResultSetHeader>(REVIEW_SQL[kind], [decision, note, adminId, refId]) // saves the decision. the SQL is picked by kind, and the values are always in the same order.

      if (result.affectedRows === 0) { // nothing changed, so the id is wrong or it was already finished.
        await connection.rollback() // closes the transaction cleanly.
        return false // the service turns this into a 404.
      }

      const apply = APPLY_SQL[kind] // looks for an extra step for this kind. only price changes have one.
      if (decision === 'approved' && apply) await connection.query(apply, [refId]) // an approved price change copies the new price into the product, inside the same transaction.

      await connection.commit() // saves everything together. either all of it happens or none of it.
      return true // success.
    } catch (error) {
      await connection.rollback() // if anything failed, undo it all so the status and price can't get out of sync.
      throw error // pass the error up so the controller can send a 500.
    } finally {
      connection.release() // gives the connection back to the pool. without this the pool eventually runs out.
    }
  }
}
