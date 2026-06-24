import { parseISO, format } from "date-fns";
import { dayRange, shiftDay, type DayKey } from "./dates";

export interface DailyPoint {
  date: DayKey;
  count: number;
}

/** Completion rate (0..1) over the last `windowDays` days, inclusive of today. */
export function completionRate(
  completedDays: Set<DayKey>,
  today: DayKey,
  windowDays: number
): number {
  const start = shiftDay(today, -(windowDays - 1));
  const days = dayRange(start, today);
  const hits = days.filter((d) => completedDays.has(d)).length;
  return days.length === 0 ? 0 : hits / days.length;
}

/** A per-day completion series suitable for line/bar charts. */
export function trendSeries(
  completedDays: Set<DayKey>,
  today: DayKey,
  windowDays: number
): DailyPoint[] {
  const start = shiftDay(today, -(windowDays - 1));
  return dayRange(start, today).map((date) => ({
    date,
    count: completedDays.has(date) ? 1 : 0,
  }));
}

/** Completions grouped by weekday name (Mon..Sun) to find a user's best day. */
export function byWeekday(completedDays: Iterable<DayKey>): {
  weekday: string;
  count: number;
}[] {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const counts = new Array(7).fill(0);
  for (const day of completedDays) {
    // getDay(): 0=Sun..6=Sat -> remap to 0=Mon..6=Sun
    const js = parseISO(day).getDay();
    counts[(js + 6) % 7] += 1;
  }
  return labels.map((weekday, i) => ({ weekday, count: counts[i] }));
}

/**
 * Aggregate consistency score (0..100) across many habits: the average of each
 * habit's completion rate over the window, expressed as a percentage.
 */
export function consistencyScore(
  rates: number[]
): number {
  if (rates.length === 0) return 0;
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
  return Math.round(avg * 100);
}

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

/** Short label like "Jun 24" for chart axes. */
export function shortLabel(day: DayKey): string {
  return format(parseISO(day), "MMM d");
}
