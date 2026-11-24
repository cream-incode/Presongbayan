/**
 * Meal library for the prototype planner. Ingredient costs use this system's own
 * sample price data (see the seeded PriceRecord rows) — not a live market feed.
 */
export const MEALS = [
  {
    id: "adobong-manok",
    name: "Adobong manok",
    description: "Chicken simmered in soy sauce, vinegar, garlic and bay leaf.",
    servings: 4,
    prep: "45 minutes",
    tags: ["pork-free", "everyday"],
    ingredients: [
      { name: "Whole chicken", qty: 1, unit: "kg", unit_price: 190, buy_unit: "kg" },
      { name: "Garlic", qty: 0.03, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Red onions", qty: 0.08, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Soy sauce", qty: 0.08, unit: "L", unit_price: 65, buy_unit: "L" },
      { name: "Vinegar", qty: 0.08, unit: "L", unit_price: 45, buy_unit: "L" },
      { name: "Cooking oil", qty: 0.03, unit: "L", unit_price: 95, buy_unit: "L" },
    ],
    steps: [
      "Marinate the chicken in soy sauce and garlic for 15 minutes.",
      "Sear the chicken in oil, then add onions and the remaining marinade.",
      "Pour in vinegar and simmer without stirring for 10 minutes.",
      "Lower the heat and simmer 20 minutes until the sauce thickens.",
    ],
  },
  {
    id: "tinolang-manok",
    name: "Tinolang manok",
    description: "Ginger chicken soup with green papaya and kangkong.",
    servings: 4,
    prep: "40 minutes",
    tags: ["pork-free", "soup"],
    ingredients: [
      { name: "Whole chicken", qty: 0.8, unit: "kg", unit_price: 190, buy_unit: "kg" },
      { name: "Ginger", qty: 0.03, unit: "kg", unit_price: 140, buy_unit: "kg" },
      { name: "Kangkong", qty: 1, unit: "bundle", unit_price: 25, buy_unit: "bundle" },
      { name: "Green papaya", qty: 0.3, unit: "kg", unit_price: 50, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
    ],
    steps: [
      "Saute ginger and onion, then add the chicken and cook until lightly browned.",
      "Add water and bring to a boil, skimming the surface.",
      "Add papaya and simmer until tender, about 12 minutes.",
      "Stir in kangkong, season with patis, and turn off the heat.",
    ],
  },
  {
    id: "sinigang-na-baboy",
    name: "Sinigang na baboy",
    description: "Sour pork soup with tomatoes, radish and kangkong.",
    servings: 4,
    prep: "55 minutes",
    tags: ["pork", "soup"],
    ingredients: [
      { name: "Pork kasim", qty: 0.8, unit: "kg", unit_price: 280, buy_unit: "kg" },
      { name: "Tomatoes", qty: 0.15, unit: "kg", unit_price: 68, buy_unit: "kg" },
      { name: "Red onions", qty: 0.08, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Kangkong", qty: 1, unit: "bundle", unit_price: 25, buy_unit: "bundle" },
      { name: "Radish (labanos)", qty: 0.2, unit: "kg", unit_price: 60, buy_unit: "kg" },
    ],
    steps: [
      "Boil pork with onion and tomatoes until the meat is tender.",
      "Add radish and simmer for 8 minutes.",
      "Season with sinigang mix or tamarind, then adjust to taste.",
      "Add kangkong last and serve hot with rice.",
    ],
  },
  {
    id: "tortang-talong",
    name: "Tortang talong",
    description: "Grilled eggplant omelette, a cheap and filling classic.",
    servings: 3,
    prep: "25 minutes",
    tags: ["vegetarian", "pork-free", "budget"],
    ingredients: [
      { name: "Eggplant", qty: 0.5, unit: "kg", unit_price: 70, buy_unit: "kg" },
      { name: "Eggs (medium)", qty: 3, unit: "pc", unit_price: 8.5, buy_unit: "pc" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Cooking oil", qty: 0.03, unit: "L", unit_price: 95, buy_unit: "L" },
    ],
    steps: [
      "Grill or boil the eggplants until soft, then peel and flatten.",
      "Beat the eggs with chopped onion and a pinch of salt.",
      "Dip each eggplant in the egg mixture.",
      "Fry until golden on both sides and serve with rice.",
    ],
  },
  {
    id: "monggo-guisa-do",
    name: "Monggo guisado",
    description: "Mung beans stewed with tomatoes, malunggay and tofu.",
    servings: 4,
    prep: "35 minutes",
    tags: ["vegetarian", "pork-free", "high-fiber"],
    ingredients: [
      { name: "Monggo beans", qty: 0.25, unit: "kg", unit_price: 90, buy_unit: "kg" },
      { name: "Tofu", qty: 1, unit: "pack", unit_price: 60, buy_unit: "pack" },
      { name: "Tomatoes", qty: 0.1, unit: "kg", unit_price: 68, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Garlic", qty: 0.02, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Malunggay", qty: 1, unit: "bundle", unit_price: 20, buy_unit: "bundle" },
    ],
    steps: [
      "Boil monggo in water until soft, about 25 minutes.",
      "Saute garlic, onion and tomatoes, then add cubed tofu.",
      "Add the cooked monggo and a little broth, then simmer 5 minutes.",
      "Stir in malunggay leaves and season with salt.",
    ],
  },
  {
    id: "ginisang-gulay",
    name: "Ginisang gulay",
    description: "Squash, string beans and pechay sauteed with garlic and onion.",
    servings: 4,
    prep: "20 minutes",
    tags: ["vegetarian", "pork-free", "budget"],
    ingredients: [
      { name: "Squash", qty: 0.4, unit: "kg", unit_price: 45, buy_unit: "kg" },
      { name: "String beans", qty: 0.25, unit: "kg", unit_price: 80, buy_unit: "kg" },
      { name: "Pechay", qty: 1, unit: "bundle", unit_price: 30, buy_unit: "bundle" },
      { name: "Garlic", qty: 0.02, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Cooking oil", qty: 0.02, unit: "L", unit_price: 95, buy_unit: "L" },
    ],
    steps: [
      "Saute garlic and onion until fragrant.",
      "Add squash and string beans with a splash of water, cover and cook 6 minutes.",
      "Add pechay and season with salt or patis.",
      "Cook 2 more minutes and serve.",
    ],
  },
  {
    id: "pritong-galunggong",
    name: "Pritong galunggong",
    description: "Crisp fried round scad with a garlic-vinegar dip.",
    servings: 3,
    prep: "20 minutes",
    tags: ["pork-free", "seafood"],
    ingredients: [
      { name: "Galunggong", qty: 0.7, unit: "kg", unit_price: 180, buy_unit: "kg" },
      { name: "Cooking oil", qty: 0.1, unit: "L", unit_price: 95, buy_unit: "L" },
      { name: "Garlic", qty: 0.02, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Vinegar", qty: 0.05, unit: "L", unit_price: 45, buy_unit: "L" },
    ],
    steps: [
      "Clean the fish, rub with salt and let it rest for 10 minutes.",
      "Heat oil in a wide pan over medium heat.",
      "Fry the fish until crisp, about 4 minutes per side.",
      "Serve with a garlic and vinegar dip.",
    ],
  },
  {
    id: "pinakbet",
    name: "Pinakbet",
    description: "Squash, eggplant and string beans sauteed with bagoong.",
    servings: 4,
    prep: "25 minutes",
    tags: ["pork-free", "vegetables"],
    ingredients: [
      { name: "Squash", qty: 0.3, unit: "kg", unit_price: 45, buy_unit: "kg" },
      { name: "Eggplant", qty: 0.3, unit: "kg", unit_price: 70, buy_unit: "kg" },
      { name: "String beans", qty: 0.2, unit: "kg", unit_price: 80, buy_unit: "kg" },
      { name: "Tomatoes", qty: 0.1, unit: "kg", unit_price: 68, buy_unit: "kg" },
      { name: "Bagoong", qty: 0.1, unit: "jar", unit_price: 45, buy_unit: "jar" },
    ],
    steps: [
      "Saute tomatoes and bagoong until fragrant.",
      "Add squash and string beans with a little water.",
      "Add eggplant and cover for 8 minutes.",
      "Season and serve with steamed rice.",
    ],
  },
  {
    id: "pancit-bihon",
    name: "Pancit bihon",
    description: "Rice noodles with cabbage, carrots and soy sauce.",
    servings: 4,
    prep: "30 minutes",
    tags: ["pork-free", "everyday"],
    ingredients: [
      { name: "Bihon noodles", qty: 1, unit: "pack", unit_price: 45, buy_unit: "pack" },
      { name: "Cabbage", qty: 0.3, unit: "kg", unit_price: 60, buy_unit: "kg" },
      { name: "Carrots", qty: 0.1, unit: "kg", unit_price: 85, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
      { name: "Soy sauce", qty: 0.05, unit: "L", unit_price: 65, buy_unit: "L" },
    ],
    steps: [
      "Soak the bihon in warm water for 10 minutes.",
      "Saute onion and vegetables, then add soy sauce.",
      "Add noodles with a cup of water and toss until absorbed.",
      "Top with calamansi before serving.",
    ],
  },
  {
    id: "ginataang-kalabasa",
    name: "Ginataang kalabasa",
    description: "Squash and string beans simmered in coconut milk.",
    servings: 4,
    prep: "30 minutes",
    tags: ["vegetarian", "pork-free"],
    ingredients: [
      { name: "Squash", qty: 0.5, unit: "kg", unit_price: 45, buy_unit: "kg" },
      { name: "Coconut milk", qty: 1, unit: "can", unit_price: 55, buy_unit: "can" },
      { name: "String beans", qty: 0.2, unit: "kg", unit_price: 80, buy_unit: "kg" },
      { name: "Garlic", qty: 0.02, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
    ],
    steps: [
      "Saute garlic and onion, then add squash.",
      "Pour in coconut milk and simmer 12 minutes.",
      "Add string beans and cook 5 minutes more.",
      "Season with salt and serve hot.",
    ],
  },
  {
    id: "arroz-caldo",
    name: "Arroz caldo",
    description: "Chicken and rice porridge with ginger, garlic and patis.",
    servings: 4,
    prep: "35 minutes",
    tags: ["pork-free", "comfort"],
    ingredients: [
      { name: "Whole chicken", qty: 0.5, unit: "kg", unit_price: 190, buy_unit: "kg" },
      { name: "Rice", qty: 0.25, unit: "kg", unit_price: 52, buy_unit: "kg" },
      { name: "Ginger", qty: 0.03, unit: "kg", unit_price: 140, buy_unit: "kg" },
      { name: "Garlic", qty: 0.02, unit: "kg", unit_price: 120, buy_unit: "kg" },
      { name: "Red onions", qty: 0.05, unit: "kg", unit_price: 150, buy_unit: "kg" },
    ],
    steps: [
      "Saute ginger, garlic and onion, then add the chicken pieces.",
      "Add rice and stir to coat, then pour in water.",
      "Simmer and stir often until the rice breaks down, about 25 minutes.",
      "Season with patis and serve with calamansi.",
    ],
  },
];

export const DIET_OPTIONS = [
  { value: "any", label: "Anything" },
  { value: "pork-free", label: "No pork" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "seafood", label: "Fish & vegetables" },
];

export function mealCost(meal) {
  return meal.ingredients.reduce((sum, item) => sum + item.qty * item.unit_price, 0);
}

export function costForHousehold(meal, household = 4) {
  return (mealCost(meal) / meal.servings) * household;
}