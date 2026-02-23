import fastify from "fastify";
import cors from "@fastify/cors";
import fastifyCookie from "@fastify/cookie";
import fastifyRawBody from "fastify-raw-body";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import swaggerPlugin from "./plugins/swagger";
import { authRoutes } from "./modules/auth/auth.routes";
import { bookingRoutes } from "./modules/bookings/booking.routes";
import { paymentRoutes } from "./modules/payments/payment.routes";
import { reportsRoutes } from "./modules/reports/reports.routes";
import { adminRoutes } from "./modules/admin/admin.routes";
import { serviceRoutes } from "./modules/services/service.routes";
import { initializeSocket } from "./shared/socket";
import { env } from "./config/env";
import { auth } from "./config/auth";

export function buildApp() {
  const app = fastify({
    // logger: true, // Enable logging by default
  }).withTypeProvider<ZodTypeProvider>();

  // Set Validator and Serializer Compiler for Zod
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Register Global Plugins
  app.register(cors, {
    origin: env.FRONTEND_URL || "*", // Reflects the request origin, allowing credentials
    credentials: true,
  });

  app.register(fastifyCookie);

  // Register raw body plugin (disabled globally, enabled per route)
  app.register(fastifyRawBody, {
    field: "rawBody",
    global: false,
    encoding: "utf8",
    runFirst: true,
  });

  app.register(swaggerPlugin);

  // Health Check
  app.get("/health", async () => {
    return { status: "ok" };
  });

  // Better-Auth catch-all route (handles /api/auth/sign-up, /api/auth/sign-in, etc.)
  app.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    async handler(request, reply) {
      try {
        const url = new URL(request.url, `http://${request.headers.host}`);
        const headers = new Headers();
        Object.entries(request.headers).forEach(([key, value]) => {
          if (value) headers.append(key, value.toString());
        });

        const req = new Request(url.toString(), {
          method: request.method,
          headers,
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        });

        const response = await auth.handler(req);

        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));
        reply.send(response.body ? await response.text() : null);
      } catch (error) {
        request.log.error(
          error instanceof Error ? error.message : "Authentication Error",
        );
        reply.status(500).send({
          error: "Internal authentication error",
          code: "AUTH_FAILURE",
        });
      }
    },
  });

  // Module Routes (legacy admin auth endpoints still on /api/auth-legacy)
  app.register(authRoutes, { prefix: "/api/auth-legacy" });

  app.register(bookingRoutes, { prefix: "/api/bookings" });
  app.register(paymentRoutes, { prefix: "/api/payments" });
  app.register(reportsRoutes, { prefix: "/api/reports" });
  app.register(adminRoutes, { prefix: "/api/admin" });
  app.register(serviceRoutes, { prefix: "/api/services" });

  return { app, initSocket: () => initializeSocket(app) };
}
