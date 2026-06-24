"use client";

import { useTransition } from "react";
import Link from "next/link";
import { parseISO, format } from "date-fns";
import { toggleEntry } from "@/app/actions/entries";
import { archiveHabit, deleteHabit } from "@/app/actions/habits";
import type { HabitView } from "@/lib/habits-data";

export function HabitCard({
  habit,
  weekDays,
  today,
  onEdit,
}: {
  habit: HabitView;
  weekDays: string[];
  today: string;
  onEdit: (habit: HabitView) => void;
}) {
  const [pending, startTransition] = useTransition();
  const done = new Set(habit.completedDays);

  const toggle = (day: string) => {
    startTransition(() => toggleEntry(habit.id, day));
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className="mt-1 inline-block h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <div>
            <Link
              href={`/dashboard/habits/${habit.id}`}
              className="font-semibold hover:underline"
            >
              {habit.name}
            </Link>
            {habit.description && (
              <p className="mt-0.5 text-sm text-muted">{habit.description}</p>
            )}
            <p className="mt-1 text-xs text-muted">
              {habit.frequencyType === "DAILY"
                ? "Daily"
                : `${habit.targetPerPeriod}× per week`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={() => onEdit(habit)}
            className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-muted hover:text-foreground"
          >
            Edit
          </button>
          <form action={archiveHabit.bind(null, habit.id)}>
            <button className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-muted hover:text-foreground">
              Archive
            </button>
          </form>
          <form
            action={deleteHabit.bind(null, habit.id)}
            onSubmit={(e) => {
              if (!confirm(`Delete "${habit.name}"? This cannot be undone.`)) {
                e.preventDefault();
              }
            }}
          >
            <button className="rounded-md px-2 py-1 text-xs text-red-500 hover:bg-red-500/10">
              Delete
            </button>
          </form>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        {weekDays.map((day) => {
          const isDone = done.has(day);
          const isToday = day === today;
          return (
            <button
              key={day}
              onClick={() => toggle(day)}
              disabled={pending}
              title={format(parseISO(day), "EEE, MMM d")}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-xs transition disabled:opacity-60 ${
                isToday ? "ring-1 ring-primary/40" : ""
              }`}
            >
              <span className="text-muted">{format(parseISO(day), "EEEEE")}</span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-medium"
                style={
                  isDone
                    ? { backgroundColor: habit.color, borderColor: habit.color, color: "#fff" }
                    : { borderColor: "var(--border)" }
                }
              >
                {format(parseISO(day), "d")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
        <Stat label="Current" value={`${habit.current}🔥`} />
        <Stat label="Longest" value={`${habit.longest}`} />
        <Stat label="30-day" value={`${Math.round(habit.rate30 * 100)}%`} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}
