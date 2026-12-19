const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Formats `YYYY-MM` (e.g. `2026-05`) as `May 2026`. */
export function formatYearMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const year = match[1]!;
  const monthIndex = Number(match[2]) - 1;
  const month = MONTHS[monthIndex];
  return month ? `${month} ${year}` : value;
}

/** Formats an inclusive `YYYY-MM` date range (e.g. `May 2026 – July 2026`). */
export function formatDateRange(startDate: string, endDate: string): string {
  return `${formatYearMonth(startDate)} \u2013 ${formatYearMonth(endDate)}`;
}
