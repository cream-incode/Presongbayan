/**
 * The five price reliability states used across PresyongBayan.
 * Every price shown in the product must map to one of these. Never show an
 * unverified or outdated price as if it were verified.
 * Rejected records are excluded from public price listings.
 */
export const RELIABILITY = {
	verified: {
		key: "verified",
		label: "Verified",
		short: "Checked by a reviewer",
		tone: "border-[#BEDDC8] bg-[#E8F4EB] text-[#1B5B3B]",
		dot: "bg-[#2F855A]",
		description:
			"A PresyongBayan reviewer has checked this price and its unit. Records older than 30 days are flagged Outdated.",
	},
	unverified: {
		key: "unverified",
		label: "Unverified",
		short: "Submitted, not yet checked",
		tone: "border-[#DDE2DC] bg-[#F1F3EF] text-[#4E5A52]",
		dot: "bg-[#8B978E]",
		description:
			"The price was submitted by a vendor or contributor but has not been reviewed yet.",
	},
	pending: {
		key: "pending",
		label: "Pending Review",
		short: "Waiting in the review queue",
		tone: "border-[#D8E1EB] bg-[#EDF2F7] text-[#3F5A72]",
		dot: "bg-[#5C7E9B]",
		description:
			"A correction or new submission is in the review queue and is being checked.",
	},
	needs_update: {
		key: "needs_update",
		label: "Needs Update",
		short: "Reviewer asked for a correction",
		tone: "border-[#F0DCB8] bg-[#FBF3E4] text-[#855A18]",
		dot: "bg-[#C08A2E]",
		description:
			"A reviewer found a mismatch in price, unit or market details and requested a correction.",
	},
	outdated: {
		key: "outdated",
		label: "Outdated",
		short: "Older than 30 days",
		tone: "border-[#EFD3CE] bg-[#FBEDEA] text-[#8E3B31]",
		dot: "bg-[#B4553F]",
		description:
			"This record has not been confirmed for more than 30 days. Treat it as a rough guide only.",
	},
};

export const RELIABILITY_ORDER = [
	"verified",
	"pending",
	"unverified",
	"needs_update",
	"outdated",
];

export function reliabilityOf(status) {
	return RELIABILITY[status] ?? RELIABILITY.unverified;
}

export function reliabilityFromDays(days, status) {
	if (status === "verified" && Number.isFinite(days) && days > 30) {
		return RELIABILITY.outdated;
	}
	return reliabilityOf(status);
}

/**
 * Derive the buyer-facing state from a record's status and update date.
 * Missing or invalid dates preserve the submitted status rather than
 * incorrectly treating the record as fresh or outdated.
 */
export function reliabilityForRecord(
	status,
	lastUpdated = null,
	now = Date.now(),
) {
	if (status !== "verified" || !lastUpdated) return reliabilityOf(status);

	const timestamp = new Date(lastUpdated).getTime();
	if (!Number.isFinite(timestamp)) return reliabilityOf(status);

	const days = (now - timestamp) / (24 * 60 * 60 * 1000);
	return reliabilityFromDays(days, status);
}

/** Rank used when sorting listings by trust: verified first. */
export function reliabilityRank(status) {
	const index = RELIABILITY_ORDER.indexOf(status);
	return index === -1 ? 9 : index;
}

export function isOutdated(days) {
	return Number.isFinite(days) && days > 30;
}
