import { FastifyReply, FastifyRequest } from "fastify";
import { serviceService } from "./service.service";
import { CreateServiceInput, UpdateServiceInput } from "./service.schema";

export const serviceController = {
  async listServices(req: FastifyRequest, reply: FastifyReply) {
    const services = await serviceService.getAllServices();
    return reply.status(200).send(services);
  },

  async getService(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    const service = await serviceService.getServiceById(id);
    if (!service) {
      return reply.status(404).send({ error: "Service not found" });
    }
    return reply.status(200).send(service);
  },

  async createService(
    req: FastifyRequest<{ Body: CreateServiceInput }>,
    reply: FastifyReply,
  ) {
    const service = await serviceService.createService(req.body);
    return reply.status(201).send(service);
  },

  async updateService(
    req: FastifyRequest<{ Params: { id: string }; Body: UpdateServiceInput }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    try {
      const service = await serviceService.updateService(id, req.body);
      return reply.status(200).send(service);
    } catch (error) {
      return reply.status(404).send({ error: "Service not found" });
    }
  },

  async deleteService(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { id } = req.params;
    try {
      const result = await serviceService.deleteService(id);
      return reply.status(200).send(result); // Returns deleted object or empty
    } catch (error) {
      // Postgres FK constraint violation handling could happen in global error handler
      // or here if we catch specific error codes.
      return reply
        .status(500)
        .send({
          error: "Could not delete service. It might be used in bookings.",
        });
    }
  },
};
