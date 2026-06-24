"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { habitSchema } from "@/lib/validation";

export interface HabitActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  ok?: boolean;
}

function parseHabit(formData: FormData) {
  return habitSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    color: formData.get("color") || "#6366f1",
    icon: formData.get("icon") || "target",
    frequencyType: formData.get("frequencyType") || "DAILY",
    targetPerPeriod: formData.get("targetPerPeriod") || 1,
  });
}

export async function createHabit(
  _prev: HabitActionState,
  formData: FormData
): Promise<HabitActionState> {
  const user = await requireUser();
  const parsed = parseHabit(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { name, description, color, icon, frequencyType, targetPerPeriod } = parsed.data;
  await prisma.habit.create({
    data: {
      userId: user.id,
      name,
      description: description || null,
      color,
      icon,
      frequencyType,
      targetPerPeriod: frequencyType === "WEEKLY" ? targetPerPeriod : 1,
    },
  });

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateHabit(
  habitId: string,
  _prev: HabitActionState,
  formData: FormData
): Promise<HabitActionState> {
  const user = await requireUser();
  const parsed = parseHabit(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const owned = await prisma.habit.findFirst({
    where: { id: habitId, userId: user.id },
    select: { id: true },
  });
  if (!owned) return { error: "Habit not found." };

  const { name, description, color, icon, frequencyType, targetPerPeriod } = parsed.data;
  await prisma.habit.update({
    where: { id: habitId },
    data: {
      name,
      description: description || null,
      color,
      icon,
      frequencyType,
      targetPerPeriod: frequencyType === "WEEKLY" ? targetPerPeriod : 1,
    },
  });

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function archiveHabit(habitId: string): Promise<void> {
  const user = await requireUser();
  await prisma.habit.updateMany({
    where: { id: habitId, userId: user.id },
    data: { archivedAt: new Date() },
  });
  revalidatePath("/dashboard");
}

export async function unarchiveHabit(habitId: string): Promise<void> {
  const user = await requireUser();
  await prisma.habit.updateMany({
    where: { id: habitId, userId: user.id },
    data: { archivedAt: null },
  });
  revalidatePath("/dashboard");
}

export async function deleteHabit(habitId: string): Promise<void> {
  const user = await requireUser();
  await prisma.habit.deleteMany({
    where: { id: habitId, userId: user.id },
  });
  revalidatePath("/dashboard");
}
