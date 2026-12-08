/**
 * Market directory used by Market Locations, Vendor Search and the vendor tools.
 * Sample metadata for the prototype, aligned with the market names used in PriceRecord rows.
 */
export const MARKETS = [
  {
    name: "Baclaran Public Market",
    city: "Pasay City",
    address: "F.B. Harrison St., Baclaran, Pasay City",
    landmark: "Beside Baclaran Church",
    weekday_hours: "4:00 AM – 8:00 PM",
    weekend_hours: "4:00 AM – 9:00 PM",
    contact: "(02) 8831-4471",
    stalls: 240,
    payment: "Cash, GCash",
    note: "Best for seafood and rice. Busiest between 5:00 and 7:00 AM.",
  },
  {
    name: "Cubao Farmers Market",
    city: "Quezon City",
    address: "Arranque St., Cubao, Quezon City",
    landmark: "Behind Farmers Plaza",
    weekday_hours: "5:00 AM – 9:00 PM",
    weekend_hours: "4:30 AM – 10:00 PM",
    contact: "(02) 8721-3308",
    stalls: 310,
    payment: "Cash, GCash, Maya",
    note: "Widest vegetable selection. Weekend deliveries arrive around 4:00 AM.",
  },
  {
    name: "Marikina Public Market",
    city: "Marikina City",
    address: "Sta. Elena St., Marikina City",
    landmark: "Near Marikina City Hall",
    weekday_hours: "4:30 AM – 8:30 PM",
    weekend_hours: "4:00 AM – 9:00 PM",
    contact: "(02) 8646-2210",
    stalls: 185,
    payment: "Cash, GCash",
    note: "Known for pork and poultry. Cheaper on Tuesdays and Wednesdays.",
  },
  {
    name: "Divisoria Market",
    city: "Manila",
    address: "Sto. Cristo, Divisoria, Manila",
    landmark: "Along C.M. Recto Ave.",
    weekday_hours: "3:00 AM – 7:00 PM",
    weekend_hours: "3:00 AM – 8:00 PM",
    contact: "(02) 8559-9042",
    stalls: 420,
    payment: "Cash only",
    note: "Wholesale pricing by the sack or crate. Bring your own bags.",
  },
  {
    name: "Taguig Public Market",
    city: "Taguig City",
    address: "M.L. Quezon St., Poblacion, Taguig City",
    landmark: "Beside Taguig City Hall",
    weekday_hours: "5:00 AM – 8:00 PM",
    weekend_hours: "5:00 AM – 9:00 PM",
    contact: "(02) 8642-1160",
    stalls: 150,
    payment: "Cash, GCash",
    note: "Smaller market with steady vegetable staples and low queue times.",
  },
];

export const MARKET_NAMES = MARKETS.map((market) => market.name);

export const CITIES = [...new Set(MARKETS.map((market) => market.city))].sort();

export function marketByName(name) {
  return MARKETS.find((market) => market.name === name) || null;
}

export function marketsInCity(city) {
  return MARKETS.filter((market) => market.city === city);
}

/** Group public price records into a vendor directory. */
export function vendorsFrom(records = []) {
  const map = new Map();
  records.forEach((record) => {
    if (!record.vendor_name) return;
    const key = `${record.vendor_name}__${record.market_name}`;
    if (!map.has(key)) {
      map.set(key, {
        name: record.vendor_name,
        market_name: record.market_name,
        city: record.city || marketByName(record.market_name)?.city || "",
        listings: [],
      });
    }
    map.get(key).listings.push(record);
  });
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}