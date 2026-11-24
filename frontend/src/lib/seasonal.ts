/** Philippine produce seasonality used by the recipe library (sample reference data). */
export const SEASONAL = [
  { month: "January", produce: ["Cabbage", "Carrots", "Pechay", "Squash", "Radish"] },
  { month: "February", produce: ["Cabbage", "Carrots", "Pechay", "Tomatoes"] },
  { month: "March", produce: ["Tomatoes", "Eggplant", "String beans", "Squash"] },
  { month: "April", produce: ["Eggplant", "String beans", "Kangkong", "Squash"] },
  { month: "May", produce: ["Kangkong", "Eggplant", "String beans", "Squash"] },
  { month: "June", produce: ["Squash", "String beans", "Malunggay", "Kangkong"] },
  { month: "July", produce: ["Malunggay", "Kangkong", "Pechay", "Squash"] },
  { month: "August", produce: ["Pechay", "Kangkong", "Squash", "Cabbage"] },
  { month: "September", produce: ["Cabbage", "Carrots", "Pechay", "Squash"] },
  { month: "October", produce: ["Cabbage", "Carrots", "Tomatoes", "Squash"] },
  { month: "November", produce: ["Cabbage", "Carrots", "Tomatoes", "Pechay"] },
  { month: "December", produce: ["Cabbage", "Carrots", "Tomatoes", "Eggplant"] },
];

export function seasonFor(monthIndex) {
  return SEASONAL[((monthIndex % 12) + 12) % 12];
}

export function isInSeason(produceName, monthIndex) {
  const season = seasonFor(monthIndex);
  const target = String(produceName).toLowerCase();
  return season.produce.some((item) => target.includes(item.toLowerCase()));
}