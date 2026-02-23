import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { serviceController } from "./service.controller";
import {
  createServiceSchema,
  updateServiceSchema,
  serviceIdParamSchema,
} from "./service.schema";
import { requireAdmin } from "../auth/auth.hooks";

export async function serviceRoutes(app: FastifyInstance) {
  const serviceRoute = app.withTypeProvider<ZodTypeProvider>();

  // List all services (Protected: includes inactive)
  serviceRoute.get(
    "/",
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ["Services"],
        description: "List all services (Admin)",
      },
    },
    async (req, reply) => serviceController.listServices(req as any, reply),
  );

  // Get one
  serviceRoute.get(
    "/:id",
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ["Services"],
        description: "Get service details",
        params: serviceIdParamSchema,
      },
    },
    async (req, reply) => serviceController.getService(req as any, reply),
  );

  // Create
  serviceRoute.post(
    "/",
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ["Services"],
        description: "Create a new service",
        body: createServiceSchema,
      },
    },
    async (req, reply) => serviceController.createService(req as any, reply),
  );

  // Update
  serviceRoute.put(
    "/:id",
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ["Services"],
        description: "Update a service",
        params: serviceIdParamSchema,
        body: updateServiceSchema,
      },
    },
    async (req, reply) => serviceController.updateService(req as any, reply),
  );

  // Delete
  serviceRoute.delete(
    "/:id",
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ["Services"],
        description: "Delete a service",
        params: serviceIdParamSchema,
      },
    },
    async (req, reply) => serviceController.deleteService(req as any, reply),
  );
}
