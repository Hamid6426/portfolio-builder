import z from "zod";

// ============ GLOBAL RESPONSE MODEL ============
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  statusCode: z.number(),
});

export type ApiResponse<T = unknown> = z.infer<typeof apiResponseSchema> & {
  data?: T;
};
