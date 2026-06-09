import { Exercise, Workout } from "@/api";

export type ExerciseSilhouetteType =
  | "run"
  | "skierg"
  | "sled-push"
  | "sled-pull"
  | "burpee"
  | "row"
  | "farmers"
  | "lunges"
  | "wallballs"
  | "strength"
  | "recovery"
  | "mobility"
  | "bike"
  | "warmup"
  | "default";

export function getExerciseSilhouetteType(name: string): ExerciseSilhouetteType {
  const n = name.toLowerCase();
  if (n.includes("ski")) return "skierg";
  if (n.includes("sled pull")) return "sled-pull";
  if (n.includes("sled push")) return "sled-push";
  if (n.includes("burpee")) return "burpee";
  if (n.includes("row")) return "row";
  if (n.includes("farmer") || n.includes("carry")) return "farmers";
  if (n.includes("lunge") || n.includes("sandbag")) return "lunges";
  if (n.includes("wall ball")) return "wallballs";
  if (n.includes("bike") || n.includes("cycle")) return "bike";
  if (n.includes("foam") || n.includes("recovery") || n.includes("walk") || n.includes("rest")) return "recovery";
  if (n.includes("mobility") || n.includes("stretch") || n.includes("yoga")) return "mobility";
  if (n.includes("warm") || n.includes("cool")) return "warmup";
  if (
    n.includes("run") ||
    n.includes("jog") ||
    n.includes("tempo") ||
    n.includes("interval") ||
    n.includes("km") ||
    n.includes("pace")
  )
    return "run";
  if (
    n.includes("squat") ||
    n.includes("deadlift") ||
    n.includes("press") ||
    n.includes("clean") ||
    n.includes("swing") ||
    n.includes("strength") ||
    n.includes("circuit") ||
    n.includes("push-up") ||
    n.includes("plank")
  )
    return "strength";
  return "default";
}

const EXERCISE_GUIDES: Record<string, string> = {
  "Easy run": "Conversational pace — you should be able to speak in full sentences.",
  "Easy jog": "Light effort. Focus on relaxed form and steady breathing.",
  "Warm-up jog": "5–8 min easy jog plus dynamic stretches before the main set.",
  "Warm-up": "5–10 min easy movement: leg swings, arm circles, light jog.",
  "Cool-down": "5–10 min easy jog or walk. Bring heart rate down gradually.",
  "Tempo intervals": "3 min hard effort, 2 min easy jog. Hard = comfortably uncomfortable.",
  "Goblet Squats": "Hold kettlebell at chest. Squat to parallel, drive up through heels.",
  "Romanian Deadlifts": "Slight knee bend, hinge at hips. Feel stretch in hamstrings.",
  "Walking Lunges": "Long steps, knee tracks over toe. Alternate legs each rep.",
  "Farmer Carry": "Heavy weights at sides. Walk tall with braced core for prescribed distance.",
  "Back Squats": "Bar on upper back. Break at hips and knees together. Full depth.",
  "Sled Push": "Low body angle, drive through legs. Short powerful steps.",
  "Sled Pull": "Face the sled, pull hand-over-hand. Keep hips low and core tight.",
  "Wall Balls": "Squat to target depth, explode up and throw to 3 m target.",
  "Burpee Broad Jumps": "Chest to floor, then jump forward with both feet.",
  "SkiErg": "Hinge at hips, pull with lats. Arms finish by your thighs.",
  "Rowing": "Drive with legs first, then lean back, then pull arms. Reverse on recovery.",
  "1 km Run": "HYROX race pace or slightly faster. Stay controlled — you'll repeat this 8 times on race day.",
  "Easy walk or bike": "Zone 1 effort only. Blood flow, no fatigue.",
  "Foam rolling": "30–60 sec per muscle group: quads, glutes, calves, lats.",
  "Mobility flow": "Hip flexor stretch, cat-cow, world's greatest stretch, ankle rocks.",
  "Bodyweight Circuit": "Move continuously with minimal rest between exercises.",
};

function matchGuide(name: string): string | undefined {
  if (EXERCISE_GUIDES[name]) return EXERCISE_GUIDES[name];
  const key = Object.keys(EXERCISE_GUIDES).find((k) => name.toLowerCase().includes(k.toLowerCase()));
  return key ? EXERCISE_GUIDES[key] : undefined;
}

export function formatExercisePrescription(ex: Exercise): string {
  const parts: string[] = [];
  if (ex.sets && ex.reps) parts.push(`${ex.sets} sets × ${ex.reps}`);
  else if (ex.sets && ex.duration) parts.push(`${ex.sets} sets × ${ex.duration}`);
  else if (ex.reps) parts.push(ex.reps);
  if (ex.duration && !(ex.sets && ex.duration)) parts.push(ex.duration);
  if (ex.distance) parts.push(ex.distance);
  return parts.join(" · ") || "Complete as prescribed";
}

export function getExerciseGuide(ex: Exercise): string | undefined {
  if (ex.notes?.trim()) return ex.notes.trim();
  return matchGuide(ex.name);
}

export interface ChartPoint {
  label: string;
  value: number;
}

/** Last N plan weeks — completed session count per week */
export function buildWeeklyVolumeData(workouts: Workout[], maxWeeks = 6): ChartPoint[] {
  const byWeek = new Map<number, number>();
  for (const w of workouts) {
    byWeek.set(w.weekNumber, (byWeek.get(w.weekNumber) ?? 0) + (w.completed ? 1 : 0));
  }
  const scheduled = new Map<number, number>();
  for (const w of workouts) {
    scheduled.set(w.weekNumber, (scheduled.get(w.weekNumber) ?? 0) + 1);
  }

  const weeks = Array.from(byWeek.keys()).sort((a, b) => a - b);
  const recent = weeks.slice(-maxWeeks);

  if (recent.length === 0) {
    return [{ label: "W1", value: 0 }];
  }

  return recent.map((week) => ({
    label: `W${week}`,
    value: byWeek.get(week) ?? 0,
  }));
}

export function buildWeeklyVolumeFromProgress(
  rows: Array<{ week: string; completed: number; scheduled: number }>,
  maxWeeks = 6
): ChartPoint[] {
  return rows.slice(-maxWeeks).map((row) => {
    const num = row.week.replace(/\D/g, "") || row.week;
    return { label: `W${num}`, value: row.completed };
  });
}

export function getCurrentWeekSummary(workouts: Workout[]): { completed: number; scheduled: number } {
  const today = new Date();
  const currentWeek = workouts.find((w) => {
    const d = new Date(w.scheduledDate);
    const diff = (today.getTime() - d.getTime()) / (7 * 24 * 60 * 60 * 1000);
    return Math.abs(diff) < 1;
  })?.weekNumber;

  if (!currentWeek) {
    const maxWeek = Math.max(...workouts.map((w) => w.weekNumber), 1);
    const weekWorkouts = workouts.filter((w) => w.weekNumber === maxWeek);
    return {
      completed: weekWorkouts.filter((w) => w.completed).length,
      scheduled: weekWorkouts.length,
    };
  }

  const weekWorkouts = workouts.filter((w) => w.weekNumber === currentWeek);
  return {
    completed: weekWorkouts.filter((w) => w.completed).length,
    scheduled: weekWorkouts.length,
  };
}
