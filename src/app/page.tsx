import Link from "next/link";
import { auth } from "@/auth";

const features = [
  {
    title: "Streaks that motivate",
    body: "Daily and weekly streaks with a grace day so one busy evening doesn't wipe out weeks of progress.",
  },
  {
    title: "A heatmap of your year",
    body: "A GitHub-style contribution grid for every habit. Watch the squares fill in and momentum build.",
  },
  {
    title: "Analytics that mean something",
    body: "Completion rates, trends over time, your best weekday, and an overall consistency score.",
  },
  {
    title: "Yours, everywhere",
    body: "Timezone-aware tracking so \"today\" is always your today — whether you're home or traveling.",
  },
];

export default async function Home() {
  const session = await auth();
  const loggedIn = !!session?.user;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <span className="text-lg font-semibold tracking-tight">
          Consist<span className="text-primary">ly</span>
        </span>
        <nav className="flex items-center gap-3 text-sm">
          {loggedIn ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:opacity-90"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-muted hover:text-foreground">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:opacity-90"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center py-16 text-center">
        <span className="mb-4 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted">
          Build habits that actually stick
        </span>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Small steps, tracked daily, become{" "}
          <span className="text-primary">big change</span>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Consistly helps you check off your habits, keep streaks alive, and see
          your consistency turn into real progress.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href={loggedIn ? "/dashboard" : "/register"}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:opacity-90"
          >
            {loggedIn ? "Go to dashboard" : "Start tracking — it's free"}
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border bg-surface px-6 py-3 font-medium transition hover:bg-surface-muted"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="grid gap-4 pb-20 sm:grid-cols-2">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <h3 className="text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted">{f.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
