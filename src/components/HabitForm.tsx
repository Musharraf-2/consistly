"use client";

import { useActionState, useEffect, useState } from "react";
import {
  createHabit,
  updateHabit,
  type HabitActionState,
} from "@/app/actions/habits";
import type { HabitView } from "@/lib/habits-data";

const COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
];

const initial: HabitActionState = {};

export function HabitForm({
  habit,
  onDone,
}: {
  habit?: HabitView;
  onDone: () => void;
}) {
  const action = habit ? updateHabit.bind(null, habit.id) : createHabit;
  const [state, formAction, pending] = useActionState(action, initial);

  const [color, setColor] = useState(habit?.color ?? COLORS[0]);
  const [frequency, setFrequency] = useState<"DAILY" | "WEEKLY">(
    habit?.frequencyType ?? "DAILY"
  );

  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  const fieldError = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Habit name
        </label>
        <input
          id="name"
          name="name"
          defaultValue={habit?.name}
          required
          placeholder="e.g. Read 20 minutes"
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-primary"
        />
        {fieldError("name") && (
          <p className="mt-1 text-xs text-red-500">{fieldError("name")}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description <span className="text-muted">(optional)</span>
        </label>
        <input
          id="description"
          name="description"
          defaultValue={habit?.description ?? ""}
          placeholder="Why does this matter to you?"
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-primary"
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium">Color</span>
        <input type="hidden" name="color" value={color} />
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full transition ${
                color === c ? "ring-2 ring-offset-2 ring-offset-surface" : ""
              }`}
              style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : undefined }}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium">Frequency</span>
        <div className="flex gap-2">
          {(["DAILY", "WEEKLY"] as const).map((f) => (
            <label
              key={f}
              className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-center text-sm transition ${
                frequency === f
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border"
              }`}
            >
              <input
                type="radio"
                name="frequencyType"
                value={f}
                checked={frequency === f}
                onChange={() => setFrequency(f)}
                className="sr-only"
              />
              {f === "DAILY" ? "Daily" : "Weekly"}
            </label>
          ))}
        </div>
      </div>

      {frequency === "WEEKLY" && (
        <div>
          <label htmlFor="targetPerPeriod" className="mb-1 block text-sm font-medium">
            Times per week
          </label>
          <input
            id="targetPerPeriod"
            name="targetPerPeriod"
            type="number"
            min={1}
            max={7}
            defaultValue={habit?.targetPerPeriod ?? 3}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-primary"
          />
        </div>
      )}

      <input type="hidden" name="icon" value={habit?.icon ?? "target"} />

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg border border-border px-4 py-2 text-sm transition hover:bg-surface-muted"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Saving…" : habit ? "Save changes" : "Create habit"}
        </button>
      </div>
    </form>
  );
}
