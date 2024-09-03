import { prisma } from "@/lib/prisma";
import { toDayKey, todayKey, shiftDay, type DayKey } from "@/lib/dates";
import { computeStreaks } from "@/lib/streaks";
import { completionRate } from "@/lib/analytics";

export interface HabitView {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  frequencyType: "DAILY" | "WEEKLY";
  targetPerPeriod: number;
  archived: boolean;
  completedDays: DayKey[];
  doneToday: boolean;
  current: number;
  longest: number;
  rate30: number;
}

export interface DashboardData {
  today: DayKey;
  timezone: string;
  weekDays: DayKey[];
  habits: HabitView[];
  archived: HabitView[];
}

function buildView(
  habit: {
    id: string;
    name: string;
    description: string | null;
    color: string;
    icon: string;
    frequencyType: "DAILY" | "WEEKLY";
    targetPerPeriod: number;
    archivedAt: Date | null;
    entries: { date: Date }[];
  },
  timezone: string,
  today: DayKey
): HabitView {
  const completedDays = habit.entries.map((e) => toDayKey(e.date, timezone));
  const set = new Set(completedDays);
  const { current, longest } = computeStreaks(set, {
    frequency: habit.frequencyType,
    targetPerPeriod: habit.targetPerPeriod,
    today,
  });

  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    color: habit.color,
    icon: habit.icon,
    frequencyType: habit.frequencyType,
    targetPerPeriod: habit.targetPerPeriod,
    archived: habit.archivedAt !== null,
    completedDays,
    doneToday: set.has(today),
    current,
    longest,
    rate30: completionRate(set, today, 30),
  };
}

export async function getDashboardData(
  userId: string,
  timezone: string
): Promise<DashboardData> {
  const today = todayKey(timezone);

  const habits = await prisma.habit.findMany({
    where: { userId },
    orderBy: [{ archivedAt: "asc" }, { createdAt: "asc" }],
    include: {
      entries: {
        orderBy: { date: "asc" },
        select: { date: true },
      },
    },
  });

  const views = habits.map((h) => buildView(h, timezone, today));

  // Last 7 days (oldest -> newest) for the quick week strip.
  const weekDays: DayKey[] = [];
  for (let i = 6; i >= 0; i--) weekDays.push(shiftDay(today, -i));

  return {
    today,
    timezone,
    weekDays,
    habits: views.filter((v) => !v.archived),
    archived: views.filter((v) => v.archived),
  };
}
