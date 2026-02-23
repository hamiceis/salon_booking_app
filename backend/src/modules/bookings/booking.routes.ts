import { FastifyInstance } from "fastify";
import { bookingController } from "./booking.controller";
import {
  createBookingSchema,
  getAvailableSlotsSchema,
  getBookingByCodeSchema,
  getBookingsSchema,
  updateBookingStatusSchema,
} from "./booking.schema";
import z from "zod";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { requireAuth } from "../auth/auth.hooks";

export async function bookingRoutes(app: FastifyInstance) {
  const bookingRoute = app.withTypeProvider<ZodTypeProvider>();

  // User's own bookings (requires login)
  bookingRoute.get(
    "/my",
    {
      schema: {
        tags: ["Bookings"],
        description: "Get bookings for the authenticated user",
      },
      preHandler: requireAuth,
    },
    bookingController.getMyBookings,
  );

  bookingRoute.get(
    "/services",
    {
      schema: {
        tags: ["Bookings"],
        description: "List all active services",
      },
    },
    bookingController.getServices,
  );

  bookingRoute.get(
    "/slots",
    {
      schema: {
        tags: ["Bookings"],
        description: "Get available time slots for a service and date",
        querystring: getAvailableSlotsSchema,
      },
    },
    bookingController.getAvailableSlots,
  );

  bookingRoute.get(
    "/",
    {
      schema: {
        tags: ["Bookings"],
        description: "Get all bookings (Admin)",
        querystring: getBookingsSchema,
      },
    },
    bookingController.getBookings,
  );

  bookingRoute.post(
    "/",
    {
      schema: {
        tags: ["Bookings"],
        description: "Create a new booking",
        body: createBookingSchema,
      },
    },
    bookingController.createBooking,
  );

  bookingRoute.get(
    "/:bookingCode",
    {
      schema: {
        tags: ["Bookings"],
        description: "Get booking details by code",
        params: getBookingByCodeSchema,
      },
    },
    bookingController.getBookingByCode,
  );

  bookingRoute.patch(
    "/:id/status",
    {
      schema: {
        tags: ["Bookings"],
        description: "Update booking status",
        params: z.object({ id: z.string() }),
        body: updateBookingStatusSchema,
      },
    },
    bookingController.updateBookingStatus,
  );

  bookingRoute.post(
    "/:id/cancel",
    {
      schema: {
        tags: ["Bookings"],
        description: "Cancel booking",
        params: z.object({ id: z.string() }),
      },
    },
    bookingController.cancelBooking,
  );
}
