# Consistly

A full-stack habit tracker with streaks, a contribution-style heatmap, and real analytics. Build better habits, keep your streaks alive, and watch your consistency turn into progress.

## Features

- **Email + password auth** (Auth.js v5) with protected routes via middleware
- **Habit CRUD** — daily or weekly habits, colors, archive & restore
- **One-tap daily check-ins** with a 7-day quick strip
- **Streak engine** — current & longest streaks, timezone-aware, with a grace day
- **Contribution heatmap** — a GitHub-style grid of the last 26 weeks per habit
- **Analytics dashboard** — completion rates, daily trends, best weekday, and an overall consistency score
- **Dark mode** and a responsive, modern UI
- **Seeded demo account** so the app looks alive on first run

## Tech stack

| Layer     | Choice                                   |
| --------- | ---------------------------------------- |
| Framework | Next.js 15 (App Router) + React 19 + TS  |
| Styling   | Tailwind CSS v4                          |
| Auth      | Auth.js (NextAuth v5), credentials       |
| Database  | PostgreSQL + Prisma ORM                  |
| Charts    | Recharts + a custom CSS-grid heatmap     |
| Tests     | Vitest (streak engine unit tests)        |
| Local DB  | Docker Compose (PostgreSQL 16)           |

## Getting started

### 1. Prerequisites

- Node 20+ and Yarn (Tailwind v4's engine requires Node 20 or newer)
- Docker (for the local PostgreSQL instance)

### 2. Install & configure

```bash
yarn install
cp .env.example .env   # then set AUTH_SECRET (openssl rand -base64 32)
```

### 3. Start PostgreSQL

```bash
yarn db:up        # docker compose up -d
```

### 4. Set up the database

```bash
yarn db:migrate   # create tables
yarn db:seed      # optional: demo data
```

### 5. Run

```bash
yarn dev
```

Open <http://localhost:3000>.

**Demo login** (after seeding): `demo@consistly.app` / `demo1234`

## Scripts

| Script             | Description                          |
| ------------------ | ------------------------------------ |
| `yarn dev`         | Start the dev server                 |
| `yarn build`       | Generate Prisma client + build       |
| `yarn test`        | Run the streak-engine unit tests     |
| `yarn db:up`       | Start PostgreSQL via Docker Compose  |
| `yarn db:migrate`  | Run Prisma migrations                |
| `yarn db:seed`     | Seed the demo account                |
| `yarn db:studio`   | Open Prisma Studio                   |

## How it works

### Timezone-aware dates

Every check-in is stored as a pure calendar date (`@db.Date`). "Today" depends
on the user's timezone, captured at sign-up, so streaks behave correctly whether
you're in Tokyo or New York. See `src/lib/dates.ts`.

### Streak engine

`src/lib/streaks.ts` is a pure, well-tested module:

- **Daily** habits count consecutive calendar days, with a *grace day* so an
  unfinished "today" doesn't break a streak before the day ends.
- **Weekly** habits group days into ISO weeks and count weeks that meet the
  target, with the same grace applied to the in-progress week.

Run the tests:

```bash
yarn test
```

### Data model

```
User ─┬─< Habit ─< HabitEntry   (UNIQUE(habitId, date))
      └─< Account / Session      (Auth.js adapter tables)
```

The `UNIQUE(habitId, date)` constraint guarantees at most one check-in per habit
per day.

## Deployment

- Push the repo to GitHub and import it into **Vercel**.
- Provision a managed Postgres (e.g. **Neon** or **Supabase**) and set
  `DATABASE_URL`, `AUTH_SECRET`, and `AUTH_URL` as environment variables.
- `yarn build` runs `prisma generate`; run `prisma migrate deploy` against the
  production database.