import { useQuery } from "@tanstack/react-query"; // the data-fetching library your app already uses.
import {
	fetchPublicPrices,
	fetchSubmissionQueue,
	toProducts,
} from "@/lib/priceApi"; // the fetchers and the product-list builder.

// every approved price, for the Compare page and anything else that reads prices. the key stays ["prices"] so your existing invalidateQueries({ queryKey: ["prices"] }) calls keep working.
export function usePublicPrices() {
	return useQuery({ queryKey: ["prices"], queryFn: fetchPublicPrices }); // react-query caches the result and refetches when something invalidates the key.
}

// the product list (one entry per product name). it shares the same cache as usePublicPrices, so it doesn't make a second request.
export function useProductsFromPrices() {
	return useQuery({
		queryKey: ["prices"],
		queryFn: fetchPublicPrices,
		select: toProducts,
	}); // select reshapes the cached prices into products.
}

// the admin's review queue. only an admin token gets an answer, so only use it on admin pages.
export function useSubmissionQueue() {
	return useQuery({
		queryKey: ["submission-queue"],
		queryFn: fetchSubmissionQueue,
	}); // its own key, so it refreshes separately from the public prices.
}
