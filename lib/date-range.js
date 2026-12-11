/**
 * Turns a date-range argument into a GAQL clause for `segments.date`.
 */

// Ranges Google Ads accepts after DURING.
const GAQL_RANGES = new Set([
  "TODAY", "YESTERDAY", "LAST_7_DAYS", "LAST_14_DAYS", "LAST_30_DAYS",
  "LAST_BUSINESS_WEEK", "THIS_MONTH", "LAST_MONTH",
  "THIS_WEEK_SUN_TODAY", "THIS_WEEK_MON_TODAY", "LAST_WEEK_SUN_SAT", "LAST_WEEK_MON_SUN",
]);

const isoDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// "LAST_90_DAYS" and similar are not GAQL ranges, so they become explicit
// dates: the N full days ending yesterday, which is how Google counts them.
function lastNDays(n, now) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  return { startDate: isoDay(start), endDate: isoDay(end) };
}

export function parseDateRange(input, now = new Date()) {
  const value = String(input || "LAST_30_DAYS").trim();
  const upper = value.toUpperCase();
  if (GAQL_RANGES.has(upper)) return { clause: `DURING ${upper}`, params: { dateRange: upper } };

  const days = upper.match(/^LAST_(\d{1,4})_DAYS$/);
  if (days && Number(days[1]) > 0) {
    const { startDate, endDate } = lastNDays(Number(days[1]), now);
    // The remote site accepts the preset name, so keep sending that.
    return { clause: `BETWEEN '${startDate}' AND '${endDate}'`, params: { dateRange: upper } };
  }

  const custom = value.match(/^(\d{4}-\d{2}-\d{2})\s*[,\s]\s*(\d{4}-\d{2}-\d{2})$/);
  if (custom) {
    return { clause: `BETWEEN '${custom[1]}' AND '${custom[2]}'`, params: { startDate: custom[1], endDate: custom[2] } };
  }
  throw new Error(`Unknown date range "${value}". Use a preset such as LAST_30_DAYS, or YYYY-MM-DD,YYYY-MM-DD.`);
}

export const duringClause = (range, now) => parseDateRange(range, now).clause;
