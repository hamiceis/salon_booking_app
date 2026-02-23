import { FastifyReply, FastifyRequest } from "fastify";
import { bookingService } from "./booking.service";
import {
  CreateBookingInput,
  GetAvailableSlotsInput,
  getBookingByCodeSchema,
  GetBookingsInput,
  UpdateBookingStatusInput,
} from "./booking.schema";
import { z } from "zod";

export function BookingController() {
  async function getServices(req: FastifyRequest, reply: FastifyReply) {
    const services = await bookingService.getActiveServices();
    return services;
  }

  async function getAvailableSlots(
    req: FastifyRequest<{ Querystring: GetAvailableSlotsInput }>,
    reply: FastifyReply,
  ) {
    const { serviceId, date } = req.query;
    const slots = await bookingService.getAvailableSlots(serviceId, date);
    return slots;
  }

  async function createBooking(
    req: FastifyRequest<{ Body: CreateBookingInput }>,
    reply: FastifyReply,
  ) {
    try {
      const result = await bookingService.createBooking(req.body);
      return reply.status(201).send(result);
    } catch (error: any) {
      req.log.error(error);
      if (error.message === "Service not found") {
        return reply.status(404).send({ error: "Service not found" });
      }
      return reply.status(500).send({ error: "Failed to create booking" });
    }
  }

  async function getBookingByCode(
    req: FastifyRequest<{ Params: z.infer<typeof getBookingByCodeSchema> }>,
    reply: FastifyReply,
  ) {
    const { bookingCode } = req.params;
    const result = await bookingService.getBookingByCode(bookingCode);

    if (!result) {
      return reply.status(404).send({ error: "Booking not found" });
    }

    return result;
  }

  async function getBookings(
    req: FastifyRequest<{ Querystring: GetBookingsInput }>,
    reply: FastifyReply,
  ) {
    const filters = req.query;
    const bookings = await bookingService.getBookings(filters);
    return bookings;
  }

  async function updateBookingStatus(
    req: FastifyRequest<{
      Params: { id: string };
      Body: UpdateBookingStatusInput;
    }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    const { status } = req.body;
    const bookingId = String(id);

    const result = await bookingService.updateStatus(bookingId, status);
    return result;
  }

  async function cancelBooking(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    const bookingId = String(id);
    const result = await bookingService.cancelBooking(bookingId);
    return result;
  }

  async function getMyBookings(req: FastifyRequest, reply: FastifyReply) {
    if (!req.user) {
      return reply.status(401).send({ error: "Unauthorized" });
    }
    const bookings = await bookingService.getMyBookings(req.user.id);
    return { bookings };
  }

  return {
    getServices,
    getAvailableSlots,
    createBooking,
    getBookingByCode,
    getBookings,
    getMyBookings,
    updateBookingStatus,
    cancelBooking,
  };
}

export const bookingController = BookingController();
