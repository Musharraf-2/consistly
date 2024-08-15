import { formatInTimeZone, toZonedTime } from "date-fns-tz";

/**
 * All habit entries are stored as pure calendar dates (YYYY-MM-DD). "Today"
 * depends on the user's timezone, so every comparison must be normalized to a
 * day key in that timezone rather than relying on the server's local time.
 */

export type DayKey = string; // "YYYY-MM-DD"

/** The current calendar day in the given timezone, e.g. "2026-06-24". */
export function todayKey(timezone: string, now: Date = new Date()): DayKey {
  return formatInTimeZone(now, timezone, "yyyy-MM-dd");
}

/** Convert an arbitrary Date (typically a stored @db.Date) to a day key. */
export function toDayKey(date: Date, timezone: string): DayKey {
  return formatInTimeZone(date, timezone, "yyyy-MM-dd");
}

/**
 * Build a UTC Date that represents a calendar day. Prisma's `@db.Date` columns
 * store only the date portion, so we anchor to midnight UTC to keep round-trips
 * stable regardless of where the server runs.
 */
export function dayKeyToUtcDate(day: DayKey): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/**
 * Parse a day key into a Date anchored at midnight UTC. All day-level math is
 * done in UTC so it never depends on the server's local timezone.
 */
function parseDayUtc(day: DayKey): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/** Number of whole days between two day keys (b - a). */
export function daysBetween(a: DayKey, b: DayKey): number {
  const ms = parseDayUtc(b).getTime() - parseDayUtc(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** Add (or subtract) days from a day key, returning a new day key. */
export function shiftDay(day: DayKey, amount: number): DayKey {
  const d = parseDayUtc(day);
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

/** The ISO week key (e.g. "2026-W26") used to group WEEKLY habits. */
export function weekKey(day: DayKey): string {
  return formatInTimeZone(parseDayUtc(day), "UTC", "RRRR-'W'II");
}

/** Inclusive list of day keys from `start` to `end`. */
export function dayRange(start: DayKey, end: DayKey): DayKey[] {
  const out: DayKey[] = [];
  let cursor = start;
  while (daysBetween(cursor, end) >= 0) {
    out.push(cursor);
    cursor = shiftDay(cursor, 1);
  }
  return out;
}

export { toZonedTime };
