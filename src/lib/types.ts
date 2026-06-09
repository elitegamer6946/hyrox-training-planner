export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type WorkoutType = "run" | "strength" | "hyrox_simulation" | "recovery" | "mixed";
export type Intensity = "low" | "moderate" | "high";
export type TrainingPhase = "base" | "build" | "peak" | "taper";

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  distance?: string;
  notes?: string;
}

export interface OnboardingInput {
  fitnessLevel: FitnessLevel;
  raceDate: string;
  daysPerWeek: number;
  sessionDuration: number;
  hasGymAccess: boolean;
  equipment: string[];
  goals?: string;
}

export interface GeneratedWorkout {
  scheduledDate: Date;
  weekNumber: number;
  dayOfWeek: number;
  title: string;
  description: string;
  workoutType: WorkoutType;
  exercises: Exercise[];
  estimatedMinutes: number;
  intensity: Intensity;
}

export const HYROX_STATIONS = [
  "SkiErg",
  "Sled Push",
  "Sled Pull",
  "Burpee Broad Jumps",
  "Rowing",
  "Farmers Carry",
  "Sandbag Lunges",
  "Wall Balls",
] as const;
