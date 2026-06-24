import { startOfISOWeek, parseISO, format, addDays } from "date-fns";
import { daysBetween, type DayKey } from "@/lib/dates";

/**
 * GitHub-style contribution grid. Columns are ISO weeks (Mon→Sun rows). Days in
 * the future are rendered as empty placeholders to keep the grid aligned.
 */
export function Heatmap({
  completedDays,
  today,
  color = "#6366f1",
  weeks = 26,
}: {
  completedDays: string[];
  today: DayKey;
  color?: string;
  weeks?: number;
}) {
  const done = new Set(completedDays);
  const firstMonday = format(
    startOfISOWeek(addDays(parseISO(today), -(weeks - 1) * 7)),
    "yyyy-MM-dd"
  );

  const columns: { day: DayKey; future: boolean; done: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: { day: DayKey; future: boolean; done: boolean }[] = [];
    for (let d = 0; d < 7; d++) {
      const day = format(addDays(parseISO(firstMonday), w * 7 + d), "yyyy-MM-dd");
      const future = daysBetween(today, day) > 0;
      col.push({ day, future, done: done.has(day) });
    }
    columns.push(col);
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1">
        {columns.map((col, i) => (
          <div key={i} className="flex flex-col gap-1">
            {col.map((cell) => (
              <div
                key={cell.day}
                title={`${format(parseISO(cell.day), "EEE, MMM d yyyy")}${
                  cell.done ? " · done" : ""
                }`}
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor: cell.future
                    ? "transparent"
                    : cell.done
                      ? color
                      : "var(--surface-muted)",
                  border: cell.future ? "none" : "1px solid var(--border)",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
