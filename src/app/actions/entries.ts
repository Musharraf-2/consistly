"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dayKeyToUtcDate } from "@/lib/dates";

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Toggle a habit's completion for a given calendar day. Creating/deleting a
 * single HabitEntry row; the UNIQUE(habitId, date) constraint guarantees there
 * is at most one entry per day.
 */
export async function toggleEntry(habitId: string, dayKey: string): Promise<void> {
  const user = await requireUser();
  if (!DAY_KEY.test(dayKey)) throw new Error("Invalid date");

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId: user.id },
    select: { id: true },
  });
  if (!habit) throw new Error("Habit not found");

  const date = dayKeyToUtcDate(dayKey);
  const existing = await prisma.habitEntry.findUnique({
    where: { habitId_date: { habitId, date } },
    select: { id: true },
  });

  if (existing) {
    await prisma.habitEntry.delete({ where: { id: existing.id } });
  } else {
    await prisma.habitEntry.create({ data: { habitId, date } });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/analytics");
}
