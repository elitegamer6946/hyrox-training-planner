import { NextResponse } from "next/server";
import { getUserId } from "@/lib/get-user-id";
import { adjustPlanForMissedWorkouts } from "@/lib/ai-coach";
import { prisma } from "@/lib/db";
import { completeWorkoutSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = completeWorkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const plan = await prisma.trainingPlan.findUnique({
      where: { userId },
    });

    if (!plan) {
      return NextResponse.json({ error: "No training plan found" }, { status: 404 });
    }

    const workout = await prisma.workout.findFirst({
      where: { id, trainingPlanId: plan.id },
    });

    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    const updated = await prisma.workout.update({
      where: { id },
      data: {
        completed: true,
        completedAt: new Date(),
        notes: parsed.data.notes,
        rating: parsed.data.rating,
      },
    });

    await adjustPlanForMissedWorkouts(userId);

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to complete workout" }, { status: 500 });
  }
}
