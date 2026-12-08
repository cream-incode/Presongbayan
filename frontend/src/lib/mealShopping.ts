import { addToShoppingList } from "@/lib/shopping";
import { pricesFor, publicPrices } from "@/lib/catalog";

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

/** Adds a meal's ingredients to the shopper's list at the lowest listed vendor price. */
export async function addMealToShoppingList({ meal, products, prices, userId }) {
  const added = [];
  const skipped = [];
  const visible = publicPrices(prices ?? []);

  for (const ingredient of meal.ingredients) {
    const product = matchProduct(products ?? [], ingredient.name);
    const options = product ? pricesFor(visible, product.id) : [];
    if (!product || options.length === 0) {
      skipped.push(ingredient.name);
      continue;
    }
    await addToShoppingList({
      userId,
      product,
      record: options[0],
      quantity: ingredient.qty,
      emoji: product.emoji ?? "ðŸ›’",
    });
    added.push(ingredient.name);
  }

  return { added, skipped };
}