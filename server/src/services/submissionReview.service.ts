import {
  ISubmissionReader,
  ISubmissionReviewer,
  REVIEW_DECISIONS,
  ReviewDecision,
  SUBMISSION_KINDS,
  Submission,
  SubmissionKind,
  SubmissionStatus,
} from '../types/submission.types' // only types, the interfaces and the word lists. never the MySQL class, that's DIP.
import { ServiceError } from './vendorApproval.service' // our shared error class that carries a status code.

// OCP: to add another list view, add a line here. the list method below doesn't change.
const LIST_FILTERS: Record<string, SubmissionStatus[]> = {
  open: ['pending', 'needs_update'], // the review queue on your page. it's the default.
  pending: ['pending'], // only the untouched ones.
  needs_update: ['needs_update'], // only the ones waiting on a vendor correction.
  approved: ['approved'], // already published.
  rejected: ['rejected'], // already rejected.
}

type DecisionInput = { kind: string; id: number; decision: string; note: string } // what we check before saving. kind and decision are plain strings here because they come straight from the request.

// OCP again: a new rule is one new line in this list.
const DECISION_RULES: ((input: DecisionInput) => string | null)[] = [
  (i) => ((SUBMISSION_KINDS as readonly string[]).includes(i.kind) ? null : 'Unknown submission type.'), // kind must be product or price. the cast is only so TypeScript lets us call includes with a plain string.
  (i) => (Number.isInteger(i.id) && i.id > 0 ? null : 'Invalid submission id.'), // the id from the url must be a positive whole number.
  (i) => ((REVIEW_DECISIONS as readonly string[]).includes(i.decision) ? null : 'Decision must be approved, needs_update or rejected.'), // only the three buttons from the page are allowed.
  (i) => (i.note.length <= 500 ? null : 'The review note is too long (500 characters max).'), // matches the column size.
  (i) => (i.decision !== 'needs_update' || i.note.length > 0 ? null : 'Please write what needs to be corrected.'), // asking for a correction without saying what to fix would be useless to the vendor.
]

// SRP: this service holds the admin's review rules for both kinds of submission. no sql and no req/res.
export class SubmissionReviewService {
  constructor(
    private reader: ISubmissionReader, // DIP: passed in from the routes file.
    private reviewer: ISubmissionReviewer // same. the MySQL class fills both slots.
  ) {}

  list(filter: string): Promise<Submission[]> {
    const statuses = LIST_FILTERS[filter] // finds the statuses for that filter word.
    if (!statuses) throw new ServiceError('Invalid status filter.', 400) // anything not in the list above is rejected.
    return this.reader.findByStatuses(statuses) // gets the matching submissions.
  }

  async decide(kind: string, id: number, adminId: number, decision: string, note: string): Promise<void> {
    for (const rule of DECISION_RULES) { // runs every rule in order.
      const error = rule({ kind, id, decision, note }) // gets null or a message.
      if (error) throw new ServiceError(error, 400) // stops at the first problem with a 400.
    }

    const reviewed = await this.reviewer.review(kind as SubmissionKind, id, adminId, decision as ReviewDecision, note || null) // the rules passed, so the casts are safe. an empty note is saved as null.
    if (!reviewed) throw new ServiceError('Submission not found or already finished.', 404) // 404 for a wrong id or one that was already decided.
  }
}
