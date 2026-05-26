import { z } from "zod";

export const userResponseSchema = z.object({
  id: z.number(),
  email: z.email("Invalid email address"),
  fullName: z.string().nullable(),
});

export const successfulRegisterResponseSchema = z.object({
  message: z.string(),
  email: z.email("Invalid email address"),
});

export const loginResponseSchema = z.object({
  message: z.string(),
  email: z.email("Invalid email address"),
  accessToken: z.string(),
  refreshToken: z.string(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type SuccessfulRegisterResponse = z.infer<
  typeof successfulRegisterResponseSchema
>;
