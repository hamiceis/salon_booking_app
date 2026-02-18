import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { reportsController } from "./reports.controller";
import { statsResponseSchema } from "./reports.schema";
import { requireAdmin } from "../auth/auth.hooks";

export async function reportsRoutes(app: FastifyInstance) {
  // Routes require admin access
  app.addHook("preHandler", requireAdmin);

  app.withTypeProvider<ZodTypeProvider>().get(
    "/stats",
    {
      schema: {
        tags: ["Reports"],
        summary: "Get admin dashboard statistics",
        response: {
          200: statsResponseSchema,
        },
      },
    },
    reportsController.getStats
  );
}
