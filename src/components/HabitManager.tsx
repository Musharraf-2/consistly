"use client";

import { useState } from "react";
import { HabitCard } from "@/components/HabitCard";
import { HabitForm } from "@/components/HabitForm";
import { Modal } from "@/components/Modal";
import { unarchiveHabit, deleteHabit } from "@/app/actions/habits";
import type { DashboardData, HabitView } from "@/lib/habits-data";

type DialogState =
  | { type: "closed" }
  | { type: "new" }
  | { type: "edit"; habit: HabitView };

export function HabitManager({ data }: { data: DashboardData }) {
  const [dialog, setDialog] = useState<DialogState>({ type: "closed" });
  const close = () => setDialog({ type: "closed" });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your habits</h1>
          <p className="text-sm text-muted">
            {data.habits.length} active · keep the streak alive
          </p>
        </div>
        <button
          onClick={() => setDialog({ type: "new" })}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          + New habit
        </button>
      </div>

      {data.habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-lg font-medium">No habits yet</p>
          <p className="mt-1 text-sm text-muted">
            Create your first habit and start building momentum today.
          </p>
          <button
            onClick={() => setDialog({ type: "new" })}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            + Create a habit
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              weekDays={data.weekDays}
              today={data.today}
              onEdit={(h) => setDialog({ type: "edit", habit: h })}
            />
          ))}
        </div>
      )}

      {data.archived.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            Archived
          </h2>
          <div className="space-y-2">
            {data.archived.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
              >
                <span className="flex items-center gap-2 text-sm text-muted">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />
                  {habit.name}
                </span>
                <div className="flex gap-1">
                  <form action={unarchiveHabit.bind(null, habit.id)}>
                    <button className="rounded-md px-2 py-1 text-xs text-primary hover:bg-primary/10">
                      Restore
                    </button>
                  </form>
                  <form action={deleteHabit.bind(null, habit.id)}>
                    <button className="rounded-md px-2 py-1 text-xs text-red-500 hover:bg-red-500/10">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {dialog.type === "new" && (
        <Modal title="New habit" onClose={close}>
          <HabitForm onDone={close} />
        </Modal>
      )}
      {dialog.type === "edit" && (
        <Modal title="Edit habit" onClose={close}>
          <HabitForm habit={dialog.habit} onDone={close} />
        </Modal>
      )}
    </div>
  );
}
