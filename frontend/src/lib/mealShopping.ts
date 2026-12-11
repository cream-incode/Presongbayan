import { addToShoppingList } from "@/lib/shopping";
import { pricesFor, pricesForUnit, publicPrices } from "@/lib/catalog";

function normalize(value = "") {
  return value.toLowerCase().replace(/\(.*?\)/g, "").trim();
}

function matchProduct(products, ingredientName) {
  const target = normalize(ingredientName);
  return (
    products.find((product) => normalize(product.name) === target) ||
    products.find((product) => {
      const name = normalize(product.name);
      return name.includes(target) || target.includes(name.split(" ")[0]);
    }) ||
    null
  );
}

/**
 * Adds an ingredient only when a vendor record uses the recipe's explicit
 * buying unit. No cross-unit conversion or implicit cheapest-price choice.
 */
export async function addMealToShoppingList({ meal, products, prices, userId }) {
  const added = [];
  const skipped = [];
  const visible = publicPrices(prices ?? []);

  for (const ingredient of meal.ingredients) {
    const product = matchProduct(products ?? [], ingredient.name);
    const options = product ? pricesFor(visible, product.id) : [];
    const requestedUnit = ingredient.buy_unit || ingredient.unit;
    const matchingOptions = pricesForUnit(options, requestedUnit);

    if (!product || matchingOptions.length === 0) {
      skipped.push(ingredient.name);
      continue;
    }

    const record = matchingOptions.reduce((best, candidate) =>
      Number(candidate.price) < Number(best.price) ? candidate : best,
    );

    await addToShoppingList({
      userId,
      product,
      record,
      quantity: ingredient.qty,
      emoji: product.emoji ?? "🛒",
    });

    added.push(ingredient.name);
  }

  return { added, skipped };
}
