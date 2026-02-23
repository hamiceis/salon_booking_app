// Enums matching server/src/shared/database/schema.ts
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show"
  | "unknown";
export type PaymentStatus = "pending" | "paid" | "expired" | "failed";
export type TransactionStatus = "pending" | "completed" | "expired" | "failed";

export interface User {
  id: string;
  name: string | undefined;
  email: string;
  role: string;
  phone?: string | null;
}

export interface Service {
  id: string; // UUID from backend
  name: string;
  description: string | null;
  price: string | number; // Decimal returns string usually
  durationMinutes: number;
  bookingFee: string | number;
  isActive: boolean;
}

export interface Booking {
  id: number;
  bookingCode: string;
  serviceId: string; // UUID
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  bookingDate: string; // YYYY-MM-DD
  bookingTime: string; // HH:mm
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: number;
  bookingId: number;
  amount: string;
  status: TransactionStatus;
}
