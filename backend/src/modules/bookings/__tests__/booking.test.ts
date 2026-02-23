import { describe, it, expect, vi, beforeEach } from "vitest";
import { bookingService } from "../booking.service";
import { bookingRepository } from "../booking.repository";
import { emitNotification } from "../../../shared/socket";

vi.mock("../booking.repository", () => ({
  bookingRepository: {
    getServiceById: vi.fn(),
    isDateClosed: vi.fn(),
    getBusinessHoursByDay: vi.fn(),
    getBookingsByDate: vi.fn(),
    createBooking: vi.fn(),
    getBookingByCode: vi.fn(),
    findAll: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

vi.mock("../../../shared/socket", () => ({
  emitNotification: vi.fn(),
}));

describe("BookingService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAvailableSlots", () => {
    it("should return empty array if service not found", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce(
        null as any,
      );
      const slots = await bookingService.getAvailableSlots(
        "service-id",
        "2026-03-25",
      );
      expect(slots).toEqual([]);
    });

    it("should return empty array if date is closed", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce({
        durationMinutes: 30,
      } as any);
      vi.mocked(bookingRepository.isDateClosed).mockResolvedValueOnce(true);
      const slots = await bookingService.getAvailableSlots(
        "service-id",
        "2026-03-25",
      );
      expect(slots).toEqual([]);
    });

    it("should return empty array if business is closed on that day of week", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce({
        durationMinutes: 30,
      } as any);
      vi.mocked(bookingRepository.isDateClosed).mockResolvedValueOnce(false);
      vi.mocked(bookingRepository.getBusinessHoursByDay).mockResolvedValueOnce({
        isOpen: false,
      } as any);
      const slots = await bookingService.getAvailableSlots(
        "service-id",
        "2026-03-25",
      );
      expect(slots).toEqual([]);
    });

    it("should generate correct slots considering existing bookings", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce({
        durationMinutes: 30,
      } as any);
      vi.mocked(bookingRepository.isDateClosed).mockResolvedValueOnce(false);
      vi.mocked(bookingRepository.getBusinessHoursByDay).mockResolvedValueOnce({
        isOpen: true,
        openTime: "09:00",
        closeTime: "10:00",
      } as any);

      // Existing booking from 09:30 to 10:00
      vi.mocked(bookingRepository.getBookingsByDate).mockResolvedValueOnce([
        { bookingTime: "09:30" } as any,
      ]);

      const slots = await bookingService.getAvailableSlots(
        "service-id",
        "2026-03-25",
      );
      // Expect available slot at 09:00, but 09:30 is taken.
      expect(slots).toEqual(["09:00"]);
    });
  });

  describe("createBooking", () => {
    it("should throw error if service does not exist", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce(
        null as any,
      );

      await expect(
        bookingService.createBooking({
          serviceId: "invalid",
          customerName: "Test",
          customerPhone: "123",
          customerEmail: "test@test.com",
          date: "2026-03-25",
          time: "10:00",
        }),
      ).rejects.toThrow("Service not found");
    });

    it("should create booking and emit notification", async () => {
      vi.mocked(bookingRepository.getServiceById).mockResolvedValueOnce({
        id: "service-1",
      } as any);
      vi.mocked(bookingRepository.createBooking).mockResolvedValueOnce({
        id: "booking-1",
      } as any);

      const result = await bookingService.createBooking({
        serviceId: "service-1",
        customerName: "Test",
        customerPhone: "123",
        customerEmail: "test@test.com",
        date: "2026-03-25",
        time: "10:00",
      });

      expect(result).toHaveProperty("bookingCode");
      expect(result.bookingCode.startsWith("BK")).toBe(true);
      expect(emitNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "booking_created",
          customerName: "Test",
        }),
      );
    });
  });

  describe("getBookings (Pagination)", () => {
    it("should calculate correct pagination metadata", async () => {
      vi.mocked(bookingRepository.findAll).mockResolvedValueOnce({
        data: [{ id: "1" }, { id: "2" }] as any,
        total: 15,
      });

      const filters = { page: 2, limit: 10 };
      const result = await bookingService.getBookings(filters);

      expect(result.data.length).toBe(2);
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.total).toBe(15);
      expect(result.meta.totalPages).toBe(2);
      expect(bookingRepository.findAll).toHaveBeenCalledWith({
        page: 2,
        limit: 10,
        offset: 10,
      });
    });
  });
});
