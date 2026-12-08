// the two kinds of thing an admin reviews. a "product" is a brand-new listing, and a "price" is a vendor asking to change the price of a live product.
export const SUBMISSION_KINDS = ['product', 'price'] as const // "as const" makes these exact words. we reuse the list to check requests too.
export type SubmissionKind = (typeof SUBMISSION_KINDS)[number] // the type version of that list.

// every status a submission can be in. needs_update means the admin asked the vendor to fix something.
export const SUBMISSION_STATUSES = ['pending', 'needs_update', 'approved', 'rejected'] as const
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number] // type version.

// the three buttons on your review page: Approve, Request correction, Reject.
export const REVIEW_DECISIONS = ['approved', 'needs_update', 'rejected'] as const
export type ReviewDecision = (typeof REVIEW_DECISIONS)[number] // type version.

// one row in the admin's queue. new products and price changes both show up in this same shape, so the page only needs one list.
export interface Submission {
  id: string // "product-7" or "price-4". the kind plus the real id, so ids from the two tables can't collide.
  kind: SubmissionKind // product or price.
  refId: number // the real id inside its own table. we send this back when reviewing.
  productId: number // the product this is about.
  productName: string // like "Regular Rice".
  vendorName: string // who submitted it.
  marketName: string // where the stall is.
  city: string // the market's location text. it's what your page shows as the city.
  unit: string // the product's unit.
  price: number // the price being submitted. for a price change this is the proposed price.
  currentPrice: number // the live price right now. for a brand-new product it's the same as price.
  status: SubmissionStatus // where it is in review.
  reviewNote: string | null // the admin's note, or null.
  submittedAt: string // when the vendor sent it.
  reviewedAt: string | null // when the admin last decided, or null.
}

// ISP: reading and deciding are two small interfaces.
export interface ISubmissionReader {
  findByStatuses(statuses: SubmissionStatus[]): Promise<Submission[]> // new products and price changes together, oldest first.
}

export interface ISubmissionReviewer {
  review(kind: SubmissionKind, refId: number, adminId: number, decision: ReviewDecision, note: string | null): Promise<boolean> // saves the decision. false if it doesn't exist or was already finished.
}
