import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().optional(),
  price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid price format (e.g., 100.00)"),
  durationMinutes: z
    .number()
    .int()
    .positive("Duration must be a positive integer"),
  bookingFee: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid fee format (e.g., 10.00)")
    .optional()
    .default("10.00"),
  isActive: z.boolean().default(true),
});

export const updateServiceSchema = z.object({
  name: z.string().min(3).optional(),
  description: z.string().optional(),
  price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  durationMinutes: z.number().int().positive().optional(),
  bookingFee: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  isActive: z.boolean().optional(),
});

export const serviceIdParamSchema = z.object({
  id: z.string().uuid(),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
