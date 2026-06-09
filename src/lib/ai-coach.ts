import { differenceInDays, format } from "date-fns";
import { prisma } from "@/lib/db";
import type { AthleteProfile, TrainingPlan, Workout } from "@prisma/client";

interface CoachContext {
  profile: AthleteProfile;
  plan: TrainingPlan & { workouts: Workout[] };
  recentMessages: { role: string; content: string }[];
}

async function buildCoachContext(userId: string): Promise<CoachContext | null> {
  const profile = await prisma.athleteProfile.findUnique({ where: { userId } });
  const plan = await prisma.trainingPlan.findUnique({
    where: { userId },
    include: {
      workouts: { orderBy: { scheduledDate: "asc" } },
    },
  });

  if (!profile || !plan) return null;

  const recentMessages = await prisma.coachMessage.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return {
    profile,
    plan,
    recentMessages: recentMessages.reverse().map((m) => ({
      role: m.role,
      content: m.content,
    })),
  };
}

function ruleBasedCoachReply(message: string, ctx: CoachContext): string {
  const completed = ctx.plan.workouts.filter((w) => w.completed).length;
  const total = ctx.plan.workouts.length;
  const missed = ctx.plan.workouts.filter(
    (w) => !w.completed && w.scheduledDate < new Date()
  ).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const daysToRace = differenceInDays(ctx.profile.raceDate, new Date());
  const lower = message.toLowerCase();

  if (lower.includes("missed") || lower.includes("skip")) {
    if (missed === 0) {
      return "You're on track — no missed workouts so far. Consistency is your biggest advantage heading into race day.";
    }
    if (missed <= 2) {
      return `You've missed ${missed} session${missed > 1 ? "s" : ""}. Don't try to cram them all in — prioritize your next scheduled HYROX simulation or run, and keep this week's remaining workouts at moderate intensity.`;
    }
    return `You've missed ${missed} workouts. I recommend dropping one optional strength session this week, adding an extra recovery day, and focusing on your next 2 key sessions: a race-pace run and a HYROX simulation. Long-term consistency beats short-term catch-up.`;
  }

  if (lower.includes("tired") || lower.includes("fatigue") || lower.includes("sore")) {
    return "Listen to your body. Swap today's high-intensity session for active recovery if soreness is systemic. HYROX training is demanding — sleep, hydration, and protein matter as much as the workouts.";
  }

  if (lower.includes("pace") || lower.includes("run")) {
    return `With ${daysToRace} days until your race, target your 1 km runs at a pace you can hold across all 8 legs. In ${ctx.plan.phase} phase, most runs should feel controlled — only peak-phase intervals should feel genuinely hard.`;
  }

  if (lower.includes("nutrition") || lower.includes("eat") || lower.includes("fuel")) {
    return "For HYROX prep: prioritize carbs around hard sessions, 1.6–2g protein per kg bodyweight daily, and practice your race-day fueling on simulation days. Don't try anything new in race week.";
  }

  if (lower.includes("progress") || lower.includes("how am i")) {
    return `You're ${completionRate}% through your plan (${completed}/${total} workouts). Race day is ${format(ctx.profile.raceDate, "MMM d")} — ${daysToRace} days out. Current phase: ${ctx.plan.phase}. ${missed > 0 ? `Address ${missed} missed workout(s) by staying consistent this week.` : "Keep executing — you're building real race fitness."}`;
  }

  if (lower.includes("station") || lower.includes("sled") || lower.includes("wall ball")) {
    return "HYROX stations reward efficiency over raw strength. Break wall balls into steady sets, drive through your legs on sled work, and practice transitions — the 1 km runs between stations are where most time is lost.";
  }

  return `Based on your ${ctx.profile.fitnessLevel} profile and ${ctx.plan.phase} phase (${completionRate}% completion), stay focused on your next scheduled session. Ask me about missed workouts, pacing, fatigue, nutrition, or any HYROX station for specific advice.`;
}

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

async function geminiCoachReply(message: string, ctx: CoachContext): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL;

  const completed = ctx.plan.workouts.filter((w) => w.completed).length;
  const missed = ctx.plan.workouts.filter(
    (w) => !w.completed && w.scheduledDate < new Date()
  ).length;

  const systemPrompt = `You are an expert HYROX coach. Be concise, actionable, and encouraging.
Athlete: ${ctx.profile.fitnessLevel} level, race on ${format(ctx.profile.raceDate, "yyyy-MM-dd")}, trains ${ctx.profile.daysPerWeek} days/week.
Plan phase: ${ctx.plan.phase}. Completed ${completed}/${ctx.plan.workouts.length} workouts. Missed: ${missed}.
Give practical HYROX-specific advice.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nAthlete question: ${message}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function getCoachResponse(userId: string, message: string): Promise<string> {
  const ctx = await buildCoachContext(userId);
  if (!ctx) {
    return "Complete your athlete profile and generate a training plan first, then I can coach you effectively.";
  }

  const aiReply = await geminiCoachReply(message, ctx);
  const reply = aiReply ?? ruleBasedCoachReply(message, ctx);

  await prisma.coachMessage.createMany({
    data: [
      { userId, role: "user", content: message },
      { userId, role: "assistant", content: reply },
    ],
  });

  return reply;
}

export async function adjustPlanForMissedWorkouts(userId: string): Promise<number> {
  const plan = await prisma.trainingPlan.findUnique({
    where: { userId },
    include: { workouts: true },
  });

  if (!plan) return 0;

  const now = new Date();
  const missed = plan.workouts.filter(
    (w) => !w.completed && w.scheduledDate < now
  );

  if (missed.length === 0) return 0;

  const upcoming = plan.workouts
    .filter((w) => !w.completed && w.scheduledDate >= now)
    .sort((a, b) => a.scheduledDate.getTime() - b.scheduledDate.getTime());

  let adjusted = 0;
  for (let i = 0; i < Math.min(missed.length, 2) && i < upcoming.length; i++) {
    const workout = upcoming[i];
    if (workout.intensity === "high") {
      await prisma.workout.update({
        where: { id: workout.id },
        data: {
          intensity: "moderate",
          notes: "Intensity reduced after missed sessions — focus on quality over volume.",
        },
      });
      adjusted++;
    }
  }

  if (adjusted > 0) {
    await prisma.notification.create({
      data: {
        userId,
        type: "plan_adjustment",
        title: "Training plan adjusted",
        message: `We reduced intensity on ${adjusted} upcoming workout(s) to help you recover from missed sessions.`,
        sentAt: new Date(),
      },
    });
  }

  return adjusted;
}
