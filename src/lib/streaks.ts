import { startOfISOWeek, parseISO, format } from "date-fns";
import { daysBetween, shiftDay, type DayKey } from "./dates";

export type Frequency = "DAILY" | "WEEKLY";

export interface StreakOptions {
  frequency: Frequency;
  /** For WEEKLY habits: completions needed within a week to count it. */
  targetPerPeriod?: number;
  /** Current calendar day in the user's timezone. */
  today: DayKey;
}

export interface StreakResult {
  current: number;
  longest: number;
}

/** Monday (ISO week start) of the week containing `day`, as a day key. */
function isoWeekStart(day: DayKey): DayKey {
  return format(startOfISOWeek(parseISO(day)), "yyyy-MM-dd");
}

/**
 * Compute current and longest streaks from a set of completed calendar days.
 *
 * DAILY: a streak is a run of consecutive calendar days. The current streak is
 * the run ending today; if today has no entry yet, the run ending *yesterday*
 * still counts as active (a grace day so the streak isn't "broken" mid-day).
 *
 * WEEKLY: days are grouped into ISO weeks. A week counts when it has at least
 * `targetPerPeriod` completions. A streak is a run of consecutive successful
 * weeks, with the same grace applied to the in-progress current week.
 */
export function computeStreaks(
  completedDays: Iterable<DayKey>,
  options: StreakOptions
): StreakResult {
  const set = new Set(completedDays);
  if (set.size === 0) return { current: 0, longest: 0 };

  if (options.frequency === "DAILY") {
    return computeDailyStreaks(set, options.today);
  }
  return computeWeeklyStreaks(set, options.today, options.targetPerPeriod ?? 1);
}

function computeDailyStreaks(set: Set<DayKey>, today: DayKey): StreakResult {
  const sorted = [...set].sort();

  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = daysBetween(sorted[i - 1], sorted[i]) === 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  // Anchor the current streak to today, or yesterday if today isn't done yet.
  let anchor: DayKey | null = null;
  if (set.has(today)) anchor = today;
  else if (set.has(shiftDay(today, -1))) anchor = shiftDay(today, -1);

  let current = 0;
  if (anchor) {
    current = 1;
    let cursor = shiftDay(anchor, -1);
    while (set.has(cursor)) {
      current++;
      cursor = shiftDay(cursor, -1);
    }
  }

  return { current, longest };
}

function computeWeeklyStreaks(
  set: Set<DayKey>,
  today: DayKey,
  target: number
): StreakResult {
  const perWeek = new Map<DayKey, number>();
  for (const day of set) {
    const wk = isoWeekStart(day);
    perWeek.set(wk, (perWeek.get(wk) ?? 0) + 1);
  }

  const successWeeks = new Set(
    [...perWeek.entries()]
      .filter(([, count]) => count >= target)
      .map(([wk]) => wk)
  );
  if (successWeeks.size === 0) return { current: 0, longest: 0 };

  const sorted = [...successWeeks].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = daysBetween(sorted[i - 1], sorted[i]) === 7 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  const thisWeek = isoWeekStart(today);
  const lastWeek = shiftDay(thisWeek, -7);
  let anchor: DayKey | null = null;
  if (successWeeks.has(thisWeek)) anchor = thisWeek;
  else if (successWeeks.has(lastWeek)) anchor = lastWeek;

  let current = 0;
  if (anchor) {
    current = 1;
    let cursor = shiftDay(anchor, -7);
    while (successWeeks.has(cursor)) {
      current++;
      cursor = shiftDay(cursor, -7);
    }
  }

  return { current, longest };
}
