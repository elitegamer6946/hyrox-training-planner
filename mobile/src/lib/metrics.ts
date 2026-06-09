import { differenceInDays } from "date-fns";
import { divisions } from "@/design-system/tokens";
import type { Workout } from "@/api";

export interface AthleteMetrics {
  hyroxScore: number;
  percentile: number;
  weeklyTrend: number;
  readiness: number;
  runningScore: number;
  strengthScore: number;
  enduranceScore: number;
  consistencyScore: number;
  recoveryScore: number;
  racePrediction: string;
  division: (typeof divisions)[number];
  nextDivision: (typeof divisions)[number] | null;
  divisionProgress: number;
  globalRank: number;
  localRank: number;
  divisionRank: number;
}

function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

export function getDivision(score: number) {
  let current: (typeof divisions)[number] = divisions[0];
  for (const d of divisions) {
    if (score >= d.minScore) current = d;
  }
  const idx = divisions.indexOf(current);
  return {
    division: current,
    nextDivision: divisions[idx + 1] ?? null,
    divisionProgress: divisions[idx + 1]
      ? clamp(((score - current.minScore) / (divisions[idx + 1].minScore - current.minScore)) * 100)
      : 100,
  };
}

export function computeAthleteMetrics(params: {
  workouts: Workout[];
  completionRate: number;
  fitnessLevel: string;
  daysToRace: number;
  avgRating?: number | null;
}): AthleteMetrics {
  const { workouts, completionRate, fitnessLevel, daysToRace, avgRating } = params;

  const completed = workouts.filter((w) => w.completed);
  const runs = completed.filter((w) => w.workoutType === "run");
  const strength = completed.filter((w) => w.workoutType === "strength");
  const hyrox = completed.filter((w) => w.workoutType === "hyrox_simulation");
  const missed = workouts.filter((w) => !w.completed && new Date(w.scheduledDate) < new Date()).length;

  const levelBoost = fitnessLevel === "advanced" ? 80 : fitnessLevel === "intermediate" ? 50 : 25;
  const consistencyScore = clamp(completionRate);
  const runningScore = clamp(runs.length * 12 + completionRate * 0.3);
  const strengthScore = clamp(strength.length * 14 + (avgRating ?? 3) * 8);
  const enduranceScore = clamp(hyrox.length * 18 + runs.length * 6);
  const recoveryScore = clamp(100 - missed * 12 - (avgRating && avgRating > 4 ? 10 : 0));

  const hyroxScore = Math.round(
    levelBoost +
      consistencyScore * 2.2 +
      runningScore * 0.8 +
      strengthScore * 0.7 +
      enduranceScore * 1.1 +
      recoveryScore * 0.4
  );

  const { division, nextDivision, divisionProgress } = getDivision(hyroxScore);
  const readiness = clamp(
    completionRate * 0.5 + recoveryScore * 0.3 + (daysToRace > 14 ? 20 : daysToRace > 7 ? 10 : 5)
  );

  const weeklyTrend = clamp(completionRate - missed * 5 + (completed.length > 3 ? 8 : -4), -15, 15);

  const baseMinutes = fitnessLevel === "advanced" ? 68 : fitnessLevel === "intermediate" ? 78 : 92;
  const improvement = (hyroxScore / 1000) * 18;
  const predicted = baseMinutes - improvement;
  const racePrediction = `${Math.floor(predicted)}:${String(Math.round((predicted % 1) * 60)).padStart(2, "0")}`;

  return {
    hyroxScore: clamp(hyroxScore, 100, 999),
    percentile: clamp(12 + hyroxScore / 12),
    weeklyTrend,
    readiness,
    runningScore: Math.round(runningScore),
    strengthScore: Math.round(strengthScore),
    enduranceScore: Math.round(enduranceScore),
    consistencyScore: Math.round(consistencyScore),
    recoveryScore: Math.round(recoveryScore),
    racePrediction,
    division,
    nextDivision,
    divisionProgress,
    globalRank: Math.max(1, Math.round(42000 - hyroxScore * 38)),
    localRank: Math.max(1, Math.round(840 - hyroxScore * 0.7)),
    divisionRank: Math.max(1, Math.round(2100 - hyroxScore * 2.1)),
  };
}

export function getCompletedStationIds(workouts: Workout[]): string[] {
  const completed = workouts.filter((w) => w.completed);
  const ids: string[] = [];

  if (completed.some((w) => w.workoutType === "run")) {
    ids.push("run-1", "run-2", "run-3", "run-4", "run-5", "run-6", "run-7", "run-8");
  }
  if (completed.some((w) => w.title.toLowerCase().includes("ski") || w.exercises?.some((e) => e.name.toLowerCase().includes("ski")))) {
    ids.push("skierg");
  }
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("sled push")))) ids.push("sled-push");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("sled pull")))) ids.push("sled-pull");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("burpee")))) ids.push("burpee");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("row")))) ids.push("row");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("farmer")))) ids.push("farmers");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("lunge")))) ids.push("lunges");
  if (completed.some((w) => w.exercises?.some((e) => e.name.toLowerCase().includes("wall ball")))) ids.push("wallballs");

  if (completed.filter((w) => w.workoutType === "hyrox_simulation").length >= 2) {
    return ["run-1", "skierg", "run-2", "sled-push", "run-3", "sled-pull", "run-4", "burpee", "run-5", "row", "run-6", "farmers", "run-7", "lunges", "run-8", "wallballs"];
  }

  return [...new Set(ids)];
}

export function formatCountdown(raceDate: string) {
  const days = differenceInDays(new Date(raceDate), new Date());
  if (days < 0) return { label: "RACE DAY", value: "00", unit: "DAYS" };
  return { label: "COUNTDOWN", value: String(days).padStart(2, "0"), unit: "DAYS" };
}
