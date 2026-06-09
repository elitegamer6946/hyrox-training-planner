import {
  addDays,
  differenceInWeeks,
  eachDayOfInterval,
  getDay,
  isBefore,
  startOfDay,
} from "date-fns";
import type {
  Exercise,
  FitnessLevel,
  GeneratedWorkout,
  Intensity,
  OnboardingInput,
  TrainingPhase,
  WorkoutType,
} from "@/lib/types";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getPhase(weeksOut: number, totalWeeks: number): TrainingPhase {
  const ratio = weeksOut / totalWeeks;
  if (ratio > 0.65) return "base";
  if (ratio > 0.35) return "build";
  if (ratio > 0.15) return "peak";
  return "taper";
}

function intensityForPhase(phase: TrainingPhase, level: FitnessLevel): Intensity {
  const map: Record<TrainingPhase, Intensity> = {
    base: "low",
    build: "moderate",
    peak: "high",
    taper: "moderate",
  };
  if (level === "beginner" && map[phase] === "high") return "moderate";
  return map[phase];
}

function runWorkout(phase: TrainingPhase, level: FitnessLevel): { title: string; exercises: Exercise[]; minutes: number } {
  const templates = {
    base: {
      beginner: { title: "Aerobic Base Run", exercises: [{ name: "Easy run", distance: "4-5 km", notes: "Conversational pace" }], minutes: 35 },
      intermediate: { title: "Aerobic Base Run", exercises: [{ name: "Easy run", distance: "6-8 km", notes: "Zone 2 effort" }], minutes: 45 },
      advanced: { title: "Aerobic Base Run", exercises: [{ name: "Easy run", distance: "8-10 km", notes: "Zone 2 effort" }], minutes: 55 },
    },
    build: {
      beginner: { title: "Tempo Intervals", exercises: [{ name: "Warm-up jog", duration: "10 min" }, { name: "Tempo intervals", reps: "4 x 3 min hard / 2 min easy" }, { name: "Cool-down", duration: "5 min" }], minutes: 40 },
      intermediate: { title: "Threshold Run", exercises: [{ name: "Warm-up", duration: "10 min" }, { name: "Threshold block", distance: "5 km", notes: "Comfortably hard" }, { name: "Cool-down", duration: "8 min" }], minutes: 50 },
      advanced: { title: "Race-Pace Intervals", exercises: [{ name: "Warm-up", duration: "12 min" }, { name: "1 km repeats", reps: "5 x 1 km @ race pace / 90s rest" }, { name: "Cool-down", duration: "10 min" }], minutes: 55 },
    },
    peak: {
      beginner: { title: "Race Simulation Run", exercises: [{ name: "Warm-up", duration: "10 min" }, { name: "Race-pace block", distance: "3 km" }, { name: "Cool-down", duration: "8 min" }], minutes: 40 },
      intermediate: { title: "HYROX Pace Run", exercises: [{ name: "Warm-up", duration: "10 min" }, { name: "8 x 1 km", reps: "8 x 1 km @ target race pace / 60s rest" }, { name: "Cool-down", duration: "10 min" }], minutes: 60 },
      advanced: { title: "HYROX Pace Run", exercises: [{ name: "Warm-up", duration: "12 min" }, { name: "8 x 1 km", reps: "8 x 1 km @ race pace / 45s rest" }, { name: "Cool-down", duration: "10 min" }], minutes: 65 },
    },
    taper: {
      beginner: { title: "Shakeout Run", exercises: [{ name: "Easy jog", distance: "3 km", notes: "Stay fresh for race day" }], minutes: 25 },
      intermediate: { title: "Shakeout Run", exercises: [{ name: "Easy jog", distance: "4 km", notes: "Include 4 x 30s strides" }], minutes: 30 },
      advanced: { title: "Pre-Race Primer", exercises: [{ name: "Easy jog", distance: "5 km" }, { name: "Strides", reps: "4 x 20s" }], minutes: 35 },
    },
  };
  return templates[phase][level];
}

function strengthWorkout(phase: TrainingPhase, level: FitnessLevel): { title: string; exercises: Exercise[]; minutes: number } {
  const base: Exercise[] = [
    { name: "Goblet Squats", sets: 4, reps: "10-12" },
    { name: "Romanian Deadlifts", sets: 3, reps: "10" },
    { name: "Walking Lunges", sets: 3, reps: "12 each leg" },
    { name: "Farmer Carry", sets: 4, duration: "40m" },
    { name: "Plank", sets: 3, duration: "45s" },
  ];

  const build: Exercise[] = [
    { name: "Back Squats", sets: 4, reps: level === "advanced" ? "6-8" : "8-10" },
    { name: "Sled Push (or heavy push)", sets: 4, distance: "20-30m" },
    { name: "Sled Pull (or row)", sets: 4, distance: "20-30m" },
    { name: "Wall Balls", sets: 4, reps: "15" },
    { name: "Burpee Broad Jumps", sets: 3, reps: "8" },
  ];

  const peak: Exercise[] = [
    { name: "Power Cleans / KB Swings", sets: 4, reps: "8" },
    { name: "Sandbag Lunges", sets: 4, reps: "20m" },
    { name: "SkiErg", sets: 4, duration: "500m" },
    { name: "Rowing", sets: 4, duration: "500m" },
    { name: "Wall Balls", sets: 3, reps: "25" },
  ];

  const taper: Exercise[] = [
    { name: "Bodyweight Circuit", notes: "2 rounds, light effort" },
    { name: "Air Squats", reps: "15" },
    { name: "Push-ups", reps: "10" },
    { name: "Band Pull-aparts", reps: "15" },
  ];

  const map = { base, build, peak, taper };
  const exercises = map[phase];
  const titles = {
    base: "Foundation Strength",
    build: "HYROX Strength",
    peak: "Race-Specific Power",
    taper: "Activation & Mobility",
  };

  return {
    title: titles[phase],
    exercises,
    minutes: phase === "taper" ? 30 : level === "beginner" ? 40 : 50,
  };
}

function hyroxSimulation(phase: TrainingPhase, level: FitnessLevel): { title: string; exercises: Exercise[]; minutes: number } {
  if (phase === "base") {
    return {
      title: "HYROX Intro Circuit",
      exercises: [
        { name: "1 km Run", distance: "1 km" },
        { name: "SkiErg", duration: "500m" },
        { name: "1 km Run", distance: "1 km" },
        { name: "Rowing", duration: "500m" },
        { name: "1 km Run", distance: "1 km" },
        { name: "Wall Balls", reps: "30" },
      ],
      minutes: level === "beginner" ? 45 : 55,
    };
  }

  if (phase === "taper") {
    return {
      title: "Mini HYROX Simulation",
      exercises: [
        { name: "1 km Run", distance: "1 km", notes: "Race pace" },
        { name: "Sled Push", distance: "25m" },
        { name: "1 km Run", distance: "1 km", notes: "Race pace" },
        { name: "Burpee Broad Jumps", reps: "20m" },
      ],
      minutes: 35,
    };
  }

  const rounds = level === "beginner" ? 2 : level === "intermediate" ? 3 : 4;
  return {
    title: `HYROX Simulation (${rounds} rounds)`,
    exercises: [
      { name: "Round structure", notes: `${rounds} rounds: 1 km run + 2 stations per round` },
      { name: "Stations rotate", notes: "SkiErg 500m, Sled Push 50m, Row 500m, Farmers 200m, Lunges 50m, Wall Balls 30" },
      { name: "Rest between rounds", duration: "2-3 min" },
    ],
    minutes: level === "beginner" ? 55 : level === "intermediate" ? 70 : 80,
  };
}

function recoveryWorkout(): { title: string; exercises: Exercise[]; minutes: number } {
  return {
    title: "Active Recovery",
    exercises: [
      { name: "Easy walk or bike", duration: "20 min" },
      { name: "Foam rolling", duration: "10 min" },
      { name: "Mobility flow", notes: "Hip openers, thoracic rotation, ankle mobility" },
    ],
    minutes: 35,
  };
}

function pickWorkoutTypes(daysPerWeek: number, weekIndex: number): WorkoutType[] {
  const patterns: Record<number, WorkoutType[][]> = {
    3: [
      ["run", "strength", "recovery"],
      ["hyrox_simulation", "run", "recovery"],
      ["strength", "run", "recovery"],
      ["hyrox_simulation", "strength", "recovery"],
    ],
    4: [
      ["run", "strength", "hyrox_simulation", "recovery"],
      ["strength", "run", "mixed", "recovery"],
      ["run", "hyrox_simulation", "strength", "recovery"],
      ["hyrox_simulation", "run", "strength", "recovery"],
    ],
    5: [
      ["run", "strength", "hyrox_simulation", "run", "recovery"],
      ["strength", "run", "mixed", "hyrox_simulation", "recovery"],
      ["run", "strength", "hyrox_simulation", "mixed", "recovery"],
      ["hyrox_simulation", "run", "strength", "run", "recovery"],
    ],
    6: [
      ["run", "strength", "hyrox_simulation", "run", "strength", "recovery"],
      ["strength", "run", "hyrox_simulation", "mixed", "run", "recovery"],
      ["run", "strength", "hyrox_simulation", "run", "mixed", "recovery"],
      ["hyrox_simulation", "run", "strength", "hyrox_simulation", "run", "recovery"],
    ],
  };

  const clamped = Math.min(6, Math.max(3, daysPerWeek));
  const pattern = patterns[clamped];
  return pattern[weekIndex % pattern.length];
}

function buildWorkout(
  type: WorkoutType,
  phase: TrainingPhase,
  level: FitnessLevel
): { title: string; description: string; exercises: Exercise[]; minutes: number; intensity: Intensity } {
  const intensity = intensityForPhase(phase, level);

  if (type === "recovery") {
    const w = recoveryWorkout();
    return { ...w, description: "Low-stress session to aid recovery and maintain mobility.", intensity: "low" };
  }

  if (type === "run") {
    const w = runWorkout(phase, level);
    return { ...w, description: "Running session focused on HYROX race pacing and aerobic capacity.", intensity };
  }

  if (type === "strength") {
    const w = strengthWorkout(phase, level);
    return { ...w, description: "Strength work targeting HYROX station demands.", intensity };
  }

  if (type === "hyrox_simulation") {
    const w = hyroxSimulation(phase, level);
    return { ...w, description: "Race-specific circuit combining runs and HYROX stations.", intensity: phase === "taper" ? "moderate" : "high" };
  }

  const run = runWorkout(phase, level);
  const str = strengthWorkout(phase, level);
  return {
    title: "Mixed Conditioning",
    description: "Combined run and functional strength session.",
    exercises: [...run.exercises.slice(0, 1), ...str.exercises.slice(0, 3)],
    minutes: run.minutes + 15,
    intensity,
  };
}

function selectTrainingDays(startDate: Date, endDate: Date, daysPerWeek: number): Date[] {
  const allDays = eachDayOfInterval({ start: startDate, end: endDate });
  const preferredDays =
    daysPerWeek >= 6
      ? [1, 2, 3, 4, 5, 6]
      : daysPerWeek === 5
        ? [1, 2, 3, 4, 6]
        : daysPerWeek === 4
          ? [1, 3, 5, 6]
          : [1, 3, 6];

  return allDays.filter((day) => preferredDays.includes(getDay(day)));
}

export function generateTrainingPlan(input: OnboardingInput, startDate = new Date()): GeneratedWorkout[] {
  const raceDate = startOfDay(new Date(input.raceDate));
  const planStart = startOfDay(startDate);

  if (!isBefore(planStart, raceDate)) {
    throw new Error("Race date must be in the future");
  }

  const totalWeeks = Math.max(4, differenceInWeeks(raceDate, planStart));
  const trainingDays = selectTrainingDays(planStart, addDays(raceDate, -3), input.daysPerWeek);
  const workouts: GeneratedWorkout[] = [];

  let weekIndex = 0;
  let currentWeek = 1;

  for (const day of trainingDays) {
    const weeksOut = differenceInWeeks(raceDate, day);
    const phase = getPhase(weeksOut, totalWeeks);
    const weekNumber = differenceInWeeks(day, planStart) + 1;

    if (weekNumber !== currentWeek) {
      weekIndex++;
      currentWeek = weekNumber;
    }

    const types = pickWorkoutTypes(input.daysPerWeek, weekIndex);
    const dayIndexInWeek = workouts.filter((w) => w.weekNumber === weekNumber).length;
    const workoutType = types[dayIndexInWeek % types.length];
    const built = buildWorkout(workoutType, phase, input.fitnessLevel);

    workouts.push({
      scheduledDate: day,
      weekNumber,
      dayOfWeek: getDay(day),
      title: built.title,
      description: built.description,
      workoutType,
      exercises: built.exercises,
      estimatedMinutes: Math.min(built.minutes, input.sessionDuration + 15),
      intensity: built.intensity,
    });
  }

  return workouts;
}

export function formatDayName(dayOfWeek: number): string {
  return DAY_NAMES[dayOfWeek] ?? "Day";
}
