import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { adminController } from "./admin.controller";
import {
  updateBusinessHourSchema,
  addClosedDaySchema,
  removeClosedDayParamsSchema,
  businessHourSchema,
  closedDaySchema,
} from "./admin.schema";
import { requireAdmin } from "../auth/auth.hooks";
import { z } from "zod";

export async function adminRoutes(app: FastifyInstance) {
  const adminRoute = app.withTypeProvider<ZodTypeProvider>();

  // Apply Auth Hook to all routes in this context
  adminRoute.addHook("onRequest", requireAdmin);

  // --- Business Hours ---

  adminRoute.get(
    "/business-hours",
    {
      schema: {
        tags: ["Admin"],
        description: "Get all business hours",
        response: {
          200: z.array(businessHourSchema),
        },
      },
    },
    adminController.getBusinessHours,
  );

  adminRoute.put(
    "/business-hours",
    {
      schema: {
        tags: ["Admin"],
        description: "Update business hour for a specific day",
        body: updateBusinessHourSchema,
        response: {
          200: z.object({ message: z.string() }),
        },
      },
    },
    adminController.updateBusinessHours,
  );

  // --- Closed Days ---

  adminRoute.get(
    "/closed-days",
    {
      schema: {
        tags: ["Admin"],
        description: "Get all closed days",
        response: {
          200: z.array(closedDaySchema),
        },
      },
    },
    adminController.getClosedDays,
  );

  adminRoute.post(
    "/closed-days",
    {
      schema: {
        tags: ["Admin"],
        description: "Add a new closed day",
        body: addClosedDaySchema,
        response: {
          201: z.object({ message: z.string() }),
        },
      },
    },
    adminController.addClosedDay,
  );

  adminRoute.delete(
    "/closed-days/:date",
    {
      schema: {
        tags: ["Admin"],
        description: "Remove a closed day",
        params: removeClosedDayParamsSchema,
        response: {
          200: z.object({ message: z.string() }),
        },
      },
    },
    adminController.removeClosedDay,
  );
}
