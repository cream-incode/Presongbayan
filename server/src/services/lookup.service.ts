import {
	Category,
	ICategoryReader,
	IMarketReader,
	Market,
} from "../types/catalog.types"; // only types and interfaces, no MySQL class. DIP again.

// SRP: this service only hands out the market and category lists. there are no rules to check, so it's tiny on purpose.
export class LookupService {
	constructor(
		private markets: IMarketReader, // DIP: passed in from the routes file.
		private categories: ICategoryReader, // same. the MySQL class fills both slots.
	) {}

	listMarkets(): Promise<Market[]> {
		return this.markets.findMarkets(); // nothing to validate, so we just pass it through.
	}

	listCategories(): Promise<Category[]> {
		return this.categories.findCategories(); // same here.
	}
}
