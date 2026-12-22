const IST_OFFSET_MS = (5 * 60 + 30) * 60_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-10-01" becomes 2026-10-01 00:00 India time, as a UTC Date. */
export function istDayStart(date: string): Date | null {
  if (!DATE_PATTERN.test(date)) return null;
  const utcMidnight = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(utcMidnight)) return null;
  const back = new Date(utcMidnight).toISOString().slice(0, 10);
  if (back !== date) return null; // rejects 2026-02-31 and similar
  return new Date(utcMidnight - IST_OFFSET_MS);
}

/** The India-time calendar day a Date falls on, as "YYYY-MM-DD". */
export function istDateOf(value: Date): string {
  return new Date(value.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}
