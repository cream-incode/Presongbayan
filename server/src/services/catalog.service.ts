import {
	CatalogProduct,
	CatalogRecord,
	IApprovedProductReader,
	ProductFilters,
	RELIABILITY_STATES,
	SORT_OPTIONS,
} from "../types/catalog.types"; // only types, the interface and the two lists. never the MySQL class, that's DIP.
import { ServiceError } from "./vendorApproval.service"; // our shared error class that carries a status code.
import { getReliabilityState } from "./reliability"; // the function that decides verified / pending_review / needs_update / outdated.

type Rule = (filters: ProductFilters) => string | null; // a rule returns an error text, or null when the filters are fine.

const isPositiveInt = (value: number | undefined) =>
	value === undefined || (Number.isInteger(value) && value > 0); // undefined is fine because the filter is optional. if it's there it must be a positive whole number, which also catches NaN from input like "abc".

// OCP: to validate a new filter, add a rule here. the validate function below doesn't change.
const FILTER_RULES: Rule[] = [
	(f) => (isPositiveInt(f.categoryId) ? null : "Invalid category."), // categoryId has to be a positive whole number if it's given.
	(f) => (isPositiveInt(f.marketId) ? null : "Invalid market."), // same for marketId.
	(f) =>
		f.search === undefined || f.search.length <= 100
			? null
			: "Search text is too long.", // keeps search text short.
	(f) =>
		f.sort === undefined || (SORT_OPTIONS as readonly string[]).includes(f.sort)
			? null
			: "Invalid sort option.", // the sort has to be one of the 4 allowed words. the cast is only so TypeScript lets us call includes with a plain string.
	(f) =>
		f.reliability === undefined ||
		(RELIABILITY_STATES as readonly string[]).includes(f.reliability)
			? null
			: "Invalid reliability state.", // same check for the reliability filter.
];

function validate(filters: ProductFilters) {
	for (const rule of FILTER_RULES) {
		// checks every rule in order.
		const error = rule(filters); // gets null or a message.
		if (error) throw new ServiceError(error, 400); // stops at the first problem with a 400 (bad request).
	}
}

// turns a raw record into what the customer sees. we pull latestUpdateStatus out because the customer only needs the finished label.
function toProduct(record: CatalogRecord, now: Date): CatalogProduct {
	const { latestUpdateStatus, ...rest } = record; // splits the record in two. "rest" is everything except latestUpdateStatus.
	return {
		...rest, // copies all the normal fields over.
		reliabilityState: getReliabilityState({
			latestUpdateStatus,
			priceUpdatedAt: record.priceUpdatedAt,
			now,
		}), // works out the label from the latest submission and the price's age.
	};
}

// SRP: this service holds only the catalog rules. no sql and no req/res.
export class ProductCatalogService {
	constructor(private reader: IApprovedProductReader) {} // DIP: the reader is passed in from the routes file.

	async list(filters: ProductFilters): Promise<CatalogProduct[]> {
		validate(filters); // checks the filters first, and it throws on a problem.
		const now = new Date(); // one "now" for the whole list, so every row is judged against the same moment.
		const products = (await this.reader.findApproved(filters)).map((record) =>
			toProduct(record, now),
		); // gets the records and gives each one its label.
		return filters.reliability
			? products.filter(
					(product) => product.reliabilityState === filters.reliability,
				)
			: products; // the label is worked out here and not in SQL, so the reliability filter also happens here. no filter means we return everything.
	}

	async getById(id: number): Promise<CatalogProduct> {
		if (!Number.isInteger(id) || id <= 0)
			throw new ServiceError("Invalid product id.", 400); // the id from the url must be a positive whole number.
		const [record] = await this.reader.findApproved({ id }); // asks for just that one. the [record] takes the first item, or undefined if the list is empty.
		if (!record) throw new ServiceError("Product not found.", 404); // pending, rejected and missing products all look the same from the outside.
		return toProduct(record, new Date()); // adds the reliability label.
	}
}
