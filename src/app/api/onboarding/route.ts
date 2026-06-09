import { NextResponse } from "next/server";
import { getUserId } from "@/lib/get-user-id";
import { prisma } from "@/lib/db";
import { generateTrainingPlan } from "@/lib/training-plan-generator";
import { onboardingSchema } from "@/lib/validators";
import { differenceInWeeks, startOfDay } from "date-fns";

export async function POST(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const raceDate = startOfDay(new Date(data.raceDate));
    const startDate = startOfDay(new Date());
    const totalWeeks = Math.max(4, differenceInWeeks(raceDate, startDate));

    let phase = "base";
    if (totalWeeks <= 2) phase = "taper";
    else if (totalWeeks <= 4) phase = "peak";
    else if (totalWeeks <= 8) phase = "build";

    await prisma.athleteProfile.upsert({
      where: { userId: userId },
      create: {
        userId: userId,
        fitnessLevel: data.fitnessLevel,
        raceDate,
        daysPerWeek: data.daysPerWeek,
        sessionDuration: data.sessionDuration,
        hasGymAccess: data.hasGymAccess,
        equipment: JSON.stringify(data.equipment),
        goals: data.goals,
      },
      update: {
        fitnessLevel: data.fitnessLevel,
        raceDate,
        daysPerWeek: data.daysPerWeek,
        sessionDuration: data.sessionDuration,
        hasGymAccess: data.hasGymAccess,
        equipment: JSON.stringify(data.equipment),
        goals: data.goals,
      },
    });

    const generated = generateTrainingPlan(
      {
        fitnessLevel: data.fitnessLevel,
        raceDate: data.raceDate,
        daysPerWeek: data.daysPerWeek,
        sessionDuration: data.sessionDuration,
        hasGymAccess: data.hasGymAccess,
        equipment: data.equipment,
        goals: data.goals,
      },
      startDate
    );

    await prisma.trainingPlan.deleteMany({ where: { userId: userId } });

    const plan = await prisma.trainingPlan.create({
      data: {
        userId: userId,
        startDate,
        raceDate,
        phase,
        workouts: {
          create: generated.map((w) => ({
            scheduledDate: w.scheduledDate,
            weekNumber: w.weekNumber,
            dayOfWeek: w.dayOfWeek,
            title: w.title,
            description: w.description,
            workoutType: w.workoutType,
            exercises: JSON.stringify(w.exercises),
            estimatedMinutes: w.estimatedMinutes,
            intensity: w.intensity,
          })),
        },
      },
      include: { workouts: true },
    });

    await prisma.notification.create({
      data: {
        userId: userId,
        type: "milestone",
        title: "Training plan created",
        message: `Your ${totalWeeks}-week HYROX plan is ready with ${plan.workouts.length} workouts.`,
        sentAt: new Date(),
      },
    });

    return NextResponse.json({ planId: plan.id, workoutCount: plan.workouts.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onboarding failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
