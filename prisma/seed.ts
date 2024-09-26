import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@consistly.app";
const DEMO_PASSWORD = "demo1234";

function shift(day: string, amount: number): Date {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + amount);
  return d;
}

function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: "Demo User",
      passwordHash,
      timezone: "UTC",
    },
  });

  // Reset existing habits for a clean seed.
  await prisma.habit.deleteMany({ where: { userId: user.id } });

  const today = toKey(new Date());

  const habits = [
    { name: "Drink water", color: "#3b82f6", icon: "droplet", frequencyType: "DAILY" as const, prob: 0.85 },
    { name: "Read 20 minutes", color: "#f59e0b", icon: "book", frequencyType: "DAILY" as const, prob: 0.7 },
    { name: "Workout", color: "#10b981", icon: "dumbbell", frequencyType: "WEEKLY" as const, target: 3, prob: 0.5 },
    { name: "Meditate", color: "#8b5cf6", icon: "lotus", frequencyType: "DAILY" as const, prob: 0.6 },
  ];

  for (const h of habits) {
    const habit = await prisma.habit.create({
      data: {
        userId: user.id,
        name: h.name,
        color: h.color,
        icon: h.icon,
        frequencyType: h.frequencyType,
        targetPerPeriod: h.frequencyType === "WEEKLY" ? (h.target ?? 3) : 1,
      },
    });

    const entries: { habitId: string; date: Date }[] = [];
    // Generate ~120 days of history with the habit's probability.
    for (let i = 0; i < 120; i++) {
      const date = shift(today, -i);
      // Bias recent days higher to produce a believable active streak.
      const recencyBoost = i < 7 ? 0.15 : 0;
      if (Math.random() < h.prob + recencyBoost) {
        entries.push({ habitId: habit.id, date });
      }
    }
    // Ensure a visible current streak for the first habit.
    if (h.name === "Drink water") {
      for (let i = 0; i < 5; i++) {
        const date = shift(today, -i);
        if (!entries.find((e) => toKey(e.date) === toKey(date))) {
          entries.push({ habitId: habit.id, date });
        }
      }
    }

    await prisma.habitEntry.createMany({ data: entries, skipDuplicates: true });
  }

  console.log(`Seeded demo account: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
