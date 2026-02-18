import { z } from "zod";

export const createCheckoutSessionSchema = z.object({
  bookingCode: z.string().min(1),
  bookingFee: z.coerce.number().min(0),
});

export const getPaymentStatusSchema = z.object({
  bookingCode: z.string().min(1),
});

export const webhookSchema = z.object({
  // Simplified schema for webhook payload - usually generic object or specific provider shape
  type: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export type CreateCheckoutSessionInput = z.infer<
  typeof createCheckoutSessionSchema
>;
export type GetPaymentStatusInput = z.infer<typeof getPaymentStatusSchema>;
