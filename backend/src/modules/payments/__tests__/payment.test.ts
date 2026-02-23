import { describe, it, expect, vi, beforeEach } from "vitest";
import { paymentService } from "../payment.service";
import { paymentRepository } from "../payment.repository";
import { stripe } from "../../../shared/providers/stripe";
import { qrCodeService } from "../../../shared/utils/qrcode";
import { emitNotification } from "../../../shared/socket";
import { bookingRepository } from "../../bookings/booking.repository";

vi.mock("../payment.repository", () => ({
  paymentRepository: {
    getBookingByCode: vi.fn(),
    getServiceById: vi.fn(),
    createPayment: vi.fn(),
    getPaymentByBookingId: vi.fn(),
    getPaymentByStripeSessionId: vi.fn(),
    updatePaymentStatus: vi.fn(),
  },
}));

vi.mock("../../../shared/providers/stripe", () => ({
  stripe: {
    checkout: {
      sessions: {
        create: vi.fn(),
      },
    },
  },
}));

vi.mock("../../../shared/utils/qrcode", () => ({
  qrCodeService: {
    generateBookingQRCode: vi.fn(),
  },
}));

vi.mock("../../../shared/socket", () => ({
  emitNotification: vi.fn(),
}));

vi.mock("../../bookings/booking.repository", () => ({
  bookingRepository: {
    updateStatus: vi.fn(),
    updatedStatusPayment: vi.fn(),
  },
}));

describe("PaymentService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createCheckoutSession", () => {
    it("should throw error if booking not found", async () => {
      vi.mocked(paymentRepository.getBookingByCode).mockResolvedValueOnce(
        null as any,
      );
      await expect(
        paymentService.createCheckoutSession({ bookingCode: "invalid" }),
      ).rejects.toThrow("Booking not found");
    });

    it("should dynamically calculate fee and create stripe checkout", async () => {
      vi.mocked(paymentRepository.getBookingByCode).mockResolvedValueOnce({
        id: "booking-1",
        bookingCode: "BK123",
        serviceId: "service-1",
        bookingDate: "2026-03-25",
        bookingTime: "10:00",
      } as any);

      vi.mocked(paymentRepository.getServiceById).mockResolvedValueOnce({
        id: "service-1",
        name: "Haircut",
        price: "100",
        bookingFee: "20", // Dynamic fee testing
      } as any);

      vi.mocked(stripe.checkout.sessions.create).mockResolvedValueOnce({
        id: "cs_test_123",
        url: "https://checkout.stripe.com/pay",
      } as any);

      vi.mocked(paymentRepository.createPayment).mockResolvedValueOnce({
        id: "payment-1",
      } as any);

      const result = await paymentService.createCheckoutSession({
        bookingCode: "BK123",
      });

      expect(result.remainingAmount).toBe(80); // 100 - 20
      expect(result.checkoutUrl).toBe("https://checkout.stripe.com/pay");

      // Verify stripe correctly received the booking fee
      expect(stripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          line_items: [
            expect.objectContaining({
              price_data: expect.objectContaining({
                unit_amount: 2000, // 20 * 100
              }),
            }),
          ],
        }),
      );
    });
  });

  describe("confirmPayment", () => {
    it("should confirm payment, update status and generate QR Code", async () => {
      vi.mocked(paymentRepository.getBookingByCode).mockResolvedValueOnce({
        id: "booking-1",
        bookingCode: "BK123",
        customerName: "Test",
      } as any);

      vi.mocked(paymentRepository.getPaymentByBookingId).mockResolvedValueOnce({
        id: "payment-1",
        status: "pending",
      } as any);

      vi.mocked(
        paymentRepository.getPaymentByStripeSessionId,
      ).mockResolvedValueOnce({
        id: "payment-1",
      } as any);

      vi.mocked(qrCodeService.generateBookingQRCode).mockResolvedValueOnce(
        "data:image/png;base64,mock",
      );

      const result = await paymentService.confirmPayment("BK123", {
        id: "cs_test_123",
      } as any);

      expect(result.success).toBe(true);
      expect(result.qrCode).toBe("data:image/png;base64,mock");
      expect(paymentRepository.updatePaymentStatus).toHaveBeenCalled();
      expect(bookingRepository.updateStatus).toHaveBeenCalledWith(
        "booking-1",
        "confirmed",
      );
      expect(emitNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: "payment_completed" }),
      );
    });
  });
});
