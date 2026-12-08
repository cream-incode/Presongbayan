const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Philippine peso, deterministic on server and client (no locale/ICU dependency). */
export function peso(amount, { decimals = 2 } = {}) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "₱0.00";
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, frac] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = value < 0 ? "-" : "";
  return `${sign}₱${grouped}${frac ? `.${frac}` : ""}`;
}

/** Short peso for tight spaces, e.g. ₱120 */
export function pesoShort(amount) {
  return peso(amount, { decimals: 0 });
}

/** "Nov 12, 2026" from an ISO date or Date, computed in UTC so SSR and client agree. */
export function shortDate(value) {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** Whole days between an ISO date and a reference date (defaults to today, UTC). */
export function daysSince(value, now = new Date()) {
  if (!value) return 0;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return 0;
  const diff = now.getTime() - d.getTime();
  return Math.max(0, Math.floor(diff / 86400000));
}

/** "3 days ago" style label. Only render after mount when `now` is the live clock. */
export function relativeDays(value, now = new Date()) {
  const days = daysSince(value, now);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  if (days < 60) return "Last month";
  return `${Math.floor(days / 30)} months ago`;
}

export function isoDaysAgo(days) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export function number(value, decimals = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n
    .toFixed(decimals)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}