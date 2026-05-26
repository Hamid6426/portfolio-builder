import { z } from "zod";

export const registerRequestSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string(),
});

export const loginRequestSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password required"),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
