import { NextResponse } from "next/server";
import { format } from "date-fns";
import { getUserId } from "@/lib/get-user-id";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.trainingPlan.findUnique({
    where: { userId },
    include: {
      workouts: { orderBy: { scheduledDate: "asc" } },
    },
  });

  if (!plan) {
    return NextResponse.json({ error: "No training plan" }, { status: 404 });
  }

  const byWeek = new Map<number, { scheduled: number; completed: number }>();
  const byType = new Map<string, { scheduled: number; completed: number }>();

  for (const w of plan.workouts) {
    const week = byWeek.get(w.weekNumber) ?? { scheduled: 0, completed: 0 };
    week.scheduled++;
    if (w.completed) week.completed++;
    byWeek.set(w.weekNumber, week);

    const type = byType.get(w.workoutType) ?? { scheduled: 0, completed: 0 };
    type.scheduled++;
    if (w.completed) type.completed++;
    byType.set(w.workoutType, type);
  }

  const weeklyProgress = Array.from(byWeek.entries()).map(([week, data]) => ({
    week: `Week ${week}`,
    completed: data.completed,
    scheduled: data.scheduled,
    rate: data.scheduled > 0 ? Math.round((data.completed / data.scheduled) * 100) : 0,
  }));

  const typeBreakdown = Array.from(byType.entries()).map(([type, data]) => ({
    type,
    completed: data.completed,
    scheduled: data.scheduled,
  }));

  const completedWorkouts = plan.workouts
    .filter((w) => w.completed && w.completedAt)
    .map((w) => ({
      date: format(w.completedAt!, "MMM d"),
      title: w.title,
      rating: w.rating,
      type: w.workoutType,
    }));

  const avgRating =
    completedWorkouts.filter((w) => w.rating).length > 0
      ? (
          completedWorkouts.reduce((sum, w) => sum + (w.rating ?? 0), 0) /
          completedWorkouts.filter((w) => w.rating).length
        ).toFixed(1)
      : null;

  return NextResponse.json({
    weeklyProgress,
    typeBreakdown,
    completedWorkouts: completedWorkouts.slice(-10),
    avgRating,
    totalCompleted: plan.workouts.filter((w) => w.completed).length,
  });
}
