import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { paymentController } from "./payment.controller";
import {
  createCheckoutSessionSchema,
  getPaymentStatusSchema,
  webhookSchema,
} from "./payment.schema";
import { z } from "zod";

export async function paymentRoutes(app: FastifyInstance) {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.post(
    "/create-checkout-session",
    {
      schema: {
        tags: ["Payments"],
        description: "Create a payment session for a booking",
        body: createCheckoutSessionSchema,
      },
    },
    paymentController.createCheckoutSession
  );

  typedApp.get(
    "/status/:bookingCode",
    {
      schema: {
        tags: ["Payments"],
        description: "Get payment status by booking code",
        params: getPaymentStatusSchema,
      },
    },
    paymentController.getPaymentStatus
  );

  typedApp.post(
    "/webhook",
    {
      config: {
        rawBody: true,
      },
      schema: {
        tags: ["Payments"],
        description: "Handle payment provider webhooks",
        body: webhookSchema,
      },
    },
    paymentController.handleWebhook
  );

}
