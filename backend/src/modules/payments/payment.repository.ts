import { eq } from "drizzle-orm";
import { db } from "../../shared/database";
import {
  bookings,
  payments,
  services,
  InsertPayment,
} from "../../shared/database/schema";

export function PaymentRepository() {
  async function getBookingByCode(bookingCode: string) {
    const result = await db
      .select()
      .from(bookings)
      .where(eq(bookings.bookingCode, bookingCode))
      .limit(1)
    return result[0];
  }

  async function getServiceById(serviceId: string) {
    const result = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);
    return result[0];
  }

  async function createPayment(data: InsertPayment) {
    const result = await db.insert(payments).values(data).returning();
    return result[0];
  }

  async function getPaymentByBookingId(bookingId: string) {
    const result = await db
      .select()
      .from(payments)
      .where(eq(payments.bookingId, bookingId))
      .limit(1);
    return result[0];
  }

  async function updatePaymentStatus(
    id: string,
    status: "pending" | "completed" | "failed" | "expired",
    completedAt?: Date,
    qrCode?: string
  ) {
    return await db
      .update(payments)
      .set({
        status,
        completedAt: completedAt || null,
        checkInQrCode: qrCode || null,
      })
      .where(eq(payments.id, id))
      .returning();
  }

  async function getPaymentByStripeSessionId(sessionId: string) {
  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.stripeSessionId, sessionId))
    .limit(1);

  return result[0];
}


  return {
    getBookingByCode,
    getServiceById,
    createPayment,
    getPaymentByBookingId,
    updatePaymentStatus,
    getPaymentByStripeSessionId
  };
}

export const paymentRepository = PaymentRepository();
