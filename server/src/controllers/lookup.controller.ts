import { Request, Response } from "express"; // types for req and res.
import { LookupService } from "../services/lookup.service"; // the service that returns the lists.
import { sendError } from "../utils/requestHelpers"; // turns errors into http responses.

// SRP: only http in and out. DIP: the service is passed in from the routes file.
export function createLookupController(service: LookupService) {
	return {
		async markets(_req: Request, res: Response) {
			// the underscore on _req tells TypeScript we know we're not using it.
			try {
				res.json({ markets: await service.listMarkets() }); // sends { markets: [...] }.
			} catch (error) {
				sendError(res, error, "Could not load markets."); // a generic 500 if the db fails.
			}
		},

		async categories(_req: Request, res: Response) {
			try {
				res.json({ categories: await service.listCategories() }); // sends { categories: [...] }.
			} catch (error) {
				sendError(res, error, "Could not load categories."); // same idea.
			}
		},
	};
}
