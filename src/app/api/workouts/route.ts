import { NextResponse } from "next/server";
import { getUserId } from "@/lib/get-user-id";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const upcoming = searchParams.get("upcoming") === "true";

  const plan = await prisma.trainingPlan.findUnique({
    where: { userId },
    include: {
      workouts: {
        orderBy: { scheduledDate: "asc" },
        where: upcoming
          ? { scheduledDate: { gte: new Date() }, completed: false }
          : undefined,
      },
    },
  });

  if (!plan) {
    return NextResponse.json({ workouts: [] });
  }

  const workouts = plan.workouts.map((w) => ({
    ...w,
    exercises: JSON.parse(w.exercises),
  }));

  return NextResponse.json({ plan, workouts });
}
