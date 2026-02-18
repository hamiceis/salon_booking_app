import { z } from "zod";

export const getAvailableSlotsSchema = z.object({
  serviceId: z.string(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format YYYY-MM-DD"),
});

export const createBookingSchema = z.object({
  serviceId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  customerName: z.string().min(1),
  customerPhone: z.string().min(1),
  customerEmail: z.string().email().optional(),
});

export const getBookingByCodeSchema = z.object({
  bookingCode: z.string().min(1),
});

export const getBookingsSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  status: z
    .enum(["pending", "confirmed", "completed", "cancelled", "no-show"])
    .optional(),
  paymentStatus: z.enum(["pending", "paid", "expired", "failed"]).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no-show"]),
});

export const bookingResponseSchema = z.object({
  id: z.string(),
  bookingCode: z.string(),
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no-show"]),
  paymentStatus: z.enum(["pending", "paid", "expired", "failed"]),
  bookingDate: z.string(),
  bookingTime: z.string(),
  customerName: z.string(),
  serviceId: z.string(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type GetAvailableSlotsInput = z.infer<typeof getAvailableSlotsSchema>;
export type GetBookingsInput = z.infer<typeof getBookingsSchema>;
export type UpdateBookingStatusInput = z.infer<
  typeof updateBookingStatusSchema
>;
