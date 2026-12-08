import { Request, Response } from "express"; // types for req and res.
import { ProductCatalogService } from "../services/catalog.service"; // the service that does the real work.
import {
	ProductFilters,
	ReliabilityState,
	SortOption,
} from "../types/catalog.types"; // the filter shape and the two word-list types, for the casts below.
import { sendError } from "../utils/requestHelpers"; // turns errors into http responses. this endpoint is public, so no getVendorId.

// query strings always arrive as text, so these helpers turn them into the right types. they return undefined when the value is missing or blank.
const asText = (value: unknown) =>
	typeof value === "string" && value.trim() ? value.trim() : undefined; // keeps only non-empty strings and trims the spaces.
const asNumber = (value: unknown) =>
	typeof value === "string" && value.trim() ? Number(value) : undefined; // turns "3" into 3. bad input like "abc" becomes NaN, and the service rejects it with a 400.

// reads the filters out of the url, like ?categoryId=3&search=rice&sort=price_asc. this is an http job, so it lives in the controller.
function toFilters(query: Request["query"]): ProductFilters {
	return {
		categoryId: asNumber(query.categoryId), // ?categoryId=3
		marketId: asNumber(query.marketId), // ?marketId=1
		search: asText(query.search), // ?search=rice
		availableOnly: query.availableOnly === "true", // ?availableOnly=true hides out-of-stock items.
		sort: asText(query.sort) as SortOption | undefined, // ?sort=price_asc. the cast is only for TypeScript, because the service checks it's a real option.
		reliability: asText(query.reliability) as ReliabilityState | undefined, // ?reliability=outdated. same idea, the service validates it.
	};
}

// SRP: only http in and out. DIP: the service is passed in from the routes file.
export function createCatalogController(service: ProductCatalogService) {
	return {
		async list(req: Request, res: Response) {
			try {
				const products = await service.list(toFilters(req.query)); // asks the service with the filters from the url.
				res.json({ products }); // wrapped in an object so we can add fields like a total later.
			} catch (error) {
				sendError(res, error, "Could not load products."); // picks the right status code and message.
			}
		},

		async getOne(req: Request, res: Response) {
			try {
				const product = await service.getById(Number(req.params.id)); // url params are strings, so Number() makes the id a number.
				res.json({ product }); // the single product.
			} catch (error) {
				sendError(res, error, "Could not load the product."); // a 404 shows up if it's missing or not approved.
			}
		},
	};
}
