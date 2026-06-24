import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { toDayKey, todayKey } from "@/lib/dates";
import { computeStreaks } from "@/lib/streaks";
import {
  completionRate,
  trendSeries,
  byWeekday,
  shortLabel,
} from "@/lib/analytics";
import { Heatmap } from "@/components/Heatmap";
import { TrendChart } from "@/components/charts/TrendChart";
import { WeekdayChart } from "@/components/charts/WeekdayChart";

export const dynamic = "force-dynamic";

export default async function HabitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const habit = await prisma.habit.findFirst({
    where: { id, userId: user.id },
    include: { entries: { orderBy: { date: "asc" }, select: { date: true } } },
  });
  if (!habit) notFound();

  const today = todayKey(user.timezone);
  const completedDays = habit.entries.map((e) => toDayKey(e.date, user.timezone));
  const set = new Set(completedDays);

  const { current, longest } = computeStreaks(set, {
    frequency: habit.frequencyType,
    targetPerPeriod: habit.targetPerPeriod,
    today,
  });

  const trend = trendSeries(set, today, 30).map((p) => ({
    label: shortLabel(p.date),
    value: p.count,
  }));
  const weekday = byWeekday(set);
  const rate30 = completionRate(set, today, 30);
  const rate90 = completionRate(set, today, 90);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
          ← Back to habits
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <span
            className="inline-block h-4 w-4 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <h1 className="text-2xl font-bold tracking-tight">{habit.name}</h1>
        </div>
        {habit.description && (
          <p className="mt-1 text-sm text-muted">{habit.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Current streak" value={`${current} 🔥`} />
        <StatCard label="Longest streak" value={`${longest}`} />
        <StatCard label="Last 30 days" value={`${Math.round(rate30 * 100)}%`} />
        <StatCard label="Last 90 days" value={`${Math.round(rate90 * 100)}%`} />
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-semibold">Last 26 weeks</h2>
        <Heatmap completedDays={completedDays} today={today} color={habit.color} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold">Completions (30 days)</h2>
          <TrendChart data={trend} color={habit.color} />
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold">By weekday</h2>
          <WeekdayChart data={weekday} color={habit.color} />
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  );
}
