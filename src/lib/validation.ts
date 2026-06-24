import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  timezone: z.string().min(1).default("UTC"),
});

export const habitSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  description: z.string().trim().max(280).optional().or(z.literal("")),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Pick a color")
    .default("#6366f1"),
  icon: z.string().min(1).max(40).default("target"),
  frequencyType: z.enum(["DAILY", "WEEKLY"]).default("DAILY"),
  targetPerPeriod: z.coerce.number().int().min(1).max(7).default(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type HabitInput = z.infer<typeof habitSchema>;
