import { requireUser } from "@/lib/session";
import { getDashboardData } from "@/lib/habits-data";
import { HabitManager } from "@/components/HabitManager";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboardData(user.id, user.timezone);

  return <HabitManager data={data} />;
}
