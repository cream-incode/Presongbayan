import { ReliabilityState } from "../types/catalog.types"; // the labels we can hand out.
import { ReviewStatus } from "../types/priceUpdate.types"; // the pending/approved/rejected type for the latest price submission.

export const OUTDATED_AFTER_DAYS = 30; // your page says records older than 30 days are flagged Outdated. change the number here if your team picks another cutoff.

// everything we need to decide a label. "now" is passed in so the rule can be tested with a fake date.
export interface ReliabilityInput {
	latestUpdateStatus: ReviewStatus | null; // the newest price submission's status, or null if there never was one.
	priceUpdatedAt: string | Date; // when the price was last confirmed. the db gives a Date and JSON gives a string, so we accept both.
	now: Date; // the current time.
}

const MS_PER_DAY = 24 * 60 * 60 * 1000; // milliseconds in one day. we divide by it to turn a time gap into days.

function ageInDays(input: ReliabilityInput): number {
	return (
		(input.now.getTime() - new Date(input.priceUpdatedAt).getTime()) /
		MS_PER_DAY
	); // new Date() handles both the Date and the string. getTime() gives milliseconds, so the gap in days is the difference over MS_PER_DAY.
}

type Rule = {
	state: ReliabilityState;
	matches: (input: ReliabilityInput) => boolean;
}; // one rule = a label plus the test for when it applies.

// OCP: the FIRST rule that matches wins, so the order matters. to add a new label later, add a rule here and nothing else changes.
const RULES: Rule[] = [
	{
		state: "pending_review",
		matches: (i) => i.latestUpdateStatus === "pending",
	}, // the vendor sent a new price and it's waiting for the admin.
	{
		state: "needs_update",
		matches: (i) => i.latestUpdateStatus === "needs_update",
	}, // the admin used "Request correction" on the latest price.
	{ state: "outdated", matches: (i) => ageInDays(i) > OUTDATED_AFTER_DAYS }, // the price is older than the cutoff. it comes after the two above so a waiting submission still shows as pending.
];

// SRP: this file only decides the label. no sql and no http.
export function getReliabilityState(input: ReliabilityInput): ReliabilityState {
	const rule = RULES.find((candidate) => candidate.matches(input)); // finds the first rule that fits, or undefined if none do.
	return rule ? rule.state : "verified"; // if nothing is wrong with the price, it's verified.
}
