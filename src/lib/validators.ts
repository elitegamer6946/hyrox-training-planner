import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]),
  raceDate: z.string().refine((val) => new Date(val) > new Date(), {
    message: "Race date must be in the future",
  }),
  daysPerWeek: z.coerce.number().int().min(3).max(6),
  sessionDuration: z.coerce.number().int().min(30).max(120),
  hasGymAccess: z.coerce.boolean(),
  equipment: z.array(z.string()).min(1, "Select at least one equipment option"),
  goals: z.string().optional(),
});

export const coachMessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(2000),
});

export const completeWorkoutSchema = z.object({
  notes: z.string().optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});
