import { NextResponse } from "next/server";
import { differenceInDays, format } from "date-fns";
import { getUserId } from "@/lib/get-user-id";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [profile, plan, notifications] = await Promise.all([
    prisma.athleteProfile.findUnique({ where: { userId } }),
    prisma.trainingPlan.findUnique({
      where: { userId },
      include: {
        workouts: { orderBy: { scheduledDate: "asc" } },
      },
    }),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  if (!profile || !plan) {
    return NextResponse.json({ needsOnboarding: true });
  }

  const completed = plan.workouts.filter((w) => w.completed).length;
  const total = plan.workouts.length;
  const missed = plan.workouts.filter(
    (w) => !w.completed && w.scheduledDate < new Date()
  ).length;

  const today = new Date();
  const todaysWorkout = plan.workouts.find(
    (w) =>
      !w.completed &&
      format(w.scheduledDate, "yyyy-MM-dd") === format(today, "yyyy-MM-dd")
  );

  const upcoming = plan.workouts
    .filter((w) => !w.completed && w.scheduledDate >= today)
    .slice(0, 5)
    .map((w) => ({ ...w, exercises: JSON.parse(w.exercises) }));

  return NextResponse.json({
    needsOnboarding: false,
    profile,
    plan: {
      id: plan.id,
      phase: plan.phase,
      raceDate: plan.raceDate,
      daysToRace: differenceInDays(plan.raceDate, today),
    },
    stats: {
      completed,
      total,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      missed,
    },
    todaysWorkout: todaysWorkout
      ? { ...todaysWorkout, exercises: JSON.parse(todaysWorkout.exercises) }
      : null,
    upcoming,
    notifications,
  });
}
