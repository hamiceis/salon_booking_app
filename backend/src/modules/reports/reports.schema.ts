import { z } from "zod";

export const statsResponseSchema = z.object({
  totalBookings: z.number(),
  totalRevenue: z.number(),
  bookingsByStatus: z.array(
    z.object({
      status: z.string(),
      count: z.number(),
    })
  ),
  paymentsByStatus: z.array(
    z.object({
      status: z.string(),
      count: z.number(),
    })
  ),
  revenueByMonth: z.array(
    z.object({
      month: z.string(),
      revenue: z.number(),
    })
  ),
  popularServices: z.array(
    z.object({
      name: z.string(),
      count: z.number(),
    })
  ),
});

export type StatsResponse = z.infer<typeof statsResponseSchema>;
