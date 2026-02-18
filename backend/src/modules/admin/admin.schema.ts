import { z } from "zod";

// --- Business Hours Schemas ---

export const businessHourSchema = z.object({
  id: z.string(),
  dayOfWeek: z.number().min(0).max(6), // 0=Sunday, 6=Saturday
  isOpen: z.boolean(),
  openTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  closeTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const updateBusinessHourSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  isOpen: z.boolean(),
  openTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  closeTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
});

export type UpdateBusinessHourInput = z.infer<typeof updateBusinessHourSchema>;

// --- Closed Days Schemas ---

export const closedDaySchema = z.object({
  id: z.string().uuid(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  reason: z.string().optional().nullable(),
  createdAt: z.date(),
});

export const addClosedDaySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  reason: z.string().optional(),
});

export const removeClosedDayParamsSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
});

export type AddClosedDayInput = z.infer<typeof addClosedDaySchema>;
