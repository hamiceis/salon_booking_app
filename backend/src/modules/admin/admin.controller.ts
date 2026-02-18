import { FastifyReply, FastifyRequest } from "fastify";
import { adminService } from "./admin.service";
import { UpdateBusinessHourInput, AddClosedDayInput } from "./admin.schema";

export const adminController = {
  // --- Business Hours ---

  async getBusinessHours(req: FastifyRequest, reply: FastifyReply) {
    const hours = await adminService.getBusinessHours();
    return reply.status(200).send(hours);
  },

  async updateBusinessHours(
    req: FastifyRequest<{ Body: UpdateBusinessHourInput }>,
    reply: FastifyReply,
  ) {
    const data = req.body;
    await adminService.updateBusinessHours(data);
    return reply.status(200).send({ message: "Updated successfully" });
  },

  // --- Closed Days ---

  async getClosedDays(req: FastifyRequest, reply: FastifyReply) {
    const days = await adminService.getClosedDays();
    return reply.status(200).send(days);
  },

  async addClosedDay(
    req: FastifyRequest<{ Body: AddClosedDayInput }>,
    reply: FastifyReply,
  ) {
    const data = req.body;
    await adminService.addClosedDay(data);
    return reply.status(201).send({ message: "Closed day added" });
  },

  async removeClosedDay(
    req: FastifyRequest<{ Params: { date: string } }>,
    reply: FastifyReply,
  ) {
    const { date } = req.params;
    await adminService.removeClosedDay(date);
    return reply.status(200).send({ message: "Closed day removed" });
  },
};
