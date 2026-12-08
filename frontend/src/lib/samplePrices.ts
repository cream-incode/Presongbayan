export const CATEGORIES = [
  { id: "rice", label: "Rice & grains" },
  { id: "meat", label: "Meat" },
  { id: "poultry", label: "Poultry" },
  { id: "seafood", label: "Fish & seafood" },
  { id: "vegetables", label: "Vegetables" },
  { id: "pantry", label: "Pantry & condiments" },
];

export const SAMPLE_MARKETS = [
  "Baclaran Public Market",
  "Cubao Farmers Market",
  "Marikina Public Market",
  "Divisoria Market",
  "Taguig Public Market",
];

/** Preview rows for the homepage comparison table (illustrative sample data). */
export const HOME_SAMPLE_PRICES = [
  {
    product: "Well-milled rice",
    emoji: "🌾",
    market: "Baclaran Public Market",
    vendor: "Aling Nena Rice Dealer",
    price: 52,
    unit: "per kg",
    updated: "Nov 15, 2026",
    status: "verified",
  },
  {
    product: "Well-milled rice",
    emoji: "🌾",
    market: "Cubao Farmers Market",
    vendor: "Mang Tonyo Grains",
    price: 54.5,
    unit: "per kg",
    updated: "Sep 28, 2026",
    status: "outdated",
  },
  {
    product: "Whole chicken",
    emoji: "🍗",
    market: "Marikina Public Market",
    vendor: "JR Poultry Stall",
    price: 190,
    unit: "per kg",
    updated: "Nov 16, 2026",
    status: "pending",
  },
  {
    product: "Tomatoes",
    emoji: "🍅",
    market: "Taguig Public Market",
    vendor: "Aling Baby Gulay",
    price: 68,
    unit: "per kg",
    updated: "Nov 14, 2026",
    status: "unverified",
  },
  {
    product: "Eggs (medium)",
    emoji: "🥚",
    market: "Divisoria Market",
    vendor: "Sari-sari Wholesale",
    price: 8.5,
    unit: "per piece",
    updated: "Nov 12, 2026",
    status: "needs_update",
  },
];

export const HOME_SAMPLE_MEALS = [
  {
    name: "Adobong manok",
    description: "Chicken simmered in soy sauce, vinegar, garlic and bay leaf.",
    cost: 218,
    servings: 4,
    tags: ["Pork-free", "Everyday"],
  },
  {
    name: "Monggo guisado",
    description: "Mung beans stewed with tomatoes, malunggay and crisp tofu bits.",
    cost: 124,
    servings: 4,
    tags: ["Meatless", "High fiber"],
  },
  {
    name: "Ginisang gulay",
    description: "Squash, string beans and pechay sauteed with garlic and onion.",
    cost: 96,
    servings: 4,
    tags: ["Vegetarian", "Budget"],
  },
];