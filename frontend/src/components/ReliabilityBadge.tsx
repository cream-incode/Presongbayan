import { cn } from "@/lib/utils";
import { reliabilityForRecord, reliabilityOf } from "@/lib/reliability";

export default function ReliabilityBadge({
	status,
	lastUpdated = null,
	className = "",
	showDot = true,
}) {
	// Use the record-aware lookup when a lastUpdated value is passed,
	// otherwise fall back to the plain status lookup.
	const meta = lastUpdated
		? reliabilityForRecord(status, lastUpdated)
		: reliabilityOf(status);

	return (
		<span
			title={meta.description}
			className={cn(
				"inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
				meta.tone,
				className,
			)}
		>
			{showDot && (
				<span
					aria-hidden="true"
					className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
				/>
			)}
			{meta.label}
		</span>
	);
}
