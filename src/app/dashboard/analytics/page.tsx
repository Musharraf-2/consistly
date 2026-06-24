import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getDashboardData } from "@/lib/habits-data";
import {
  consistencyScore,
  byWeekday,
  shortLabel,
} from "@/lib/analytics";
import { dayRange, shiftDay } from "@/lib/dates";
import { TrendChart } from "@/components/charts/TrendChart";
import { WeekdayChart } from "@/components/charts/WeekdayChart";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await requireUser();
  const data = await getDashboardData(user.id, user.timezone);
  const habits = data.habits;

  const score = consistencyScore(habits.map((h) => h.rate30));

  // Combined daily completions across all active habits (last 30 days).
  const start = shiftDay(data.today, -29);
  const days = dayRange(start, data.today);
  const perDay = new Map<string, number>();
  for (const h of habits) {
    for (const d of h.completedDays) {
      perDay.set(d, (perDay.get(d) ?? 0) + 1);
    }
  }
  const trend = days.map((d) => ({
    label: shortLabel(d),
    value: perDay.get(d) ?? 0,
  }));

  const allDays = habits.flatMap((h) => h.completedDays);
  const weekday = byWeekday(allDays);

  const totalCompletions = allDays.length;
  const bestDay = [...weekday].sort((a, b) => b.count - a.count)[0];

  if (habits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
        <p className="text-lg font-medium">Nothing to analyze yet</p>
        <p className="mt-1 text-sm text-muted">
          Add a habit and start checking in to unlock your analytics.
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Go to habits
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted">How consistent have you been lately?</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Consistency (30d)" value={`${score}%`} />
        <StatCard label="Active habits" value={`${habits.length}`} />
        <StatCard label="Total check-ins" value={`${totalCompletions}`} />
        <StatCard
          label="Best weekday"
          value={bestDay && bestDay.count > 0 ? bestDay.weekday : "—"}
        />
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-semibold">Completions per day (30 days)</h2>
        <TrendChart data={trend} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold">Check-ins by weekday</h2>
          <WeekdayChart data={weekday} />
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold">Per-habit breakdown</h2>
          <div className="space-y-2">
            {habits.map((h) => (
              <Link
                key={h.id}
                href={`/dashboard/habits/${h.id}`}
                className="flex items-center justify-between rounded-lg px-2 py-2 transition hover:bg-surface-muted"
              >
                <span className="flex items-center gap-2 text-sm">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                  {h.name}
                </span>
                <span className="flex items-center gap-4 text-xs text-muted">
                  <span>{h.current}🔥</span>
                  <span className="w-10 text-right">{Math.round(h.rate30 * 100)}%</span>
                </span>
              </Link>
            ))}
          </div>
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
