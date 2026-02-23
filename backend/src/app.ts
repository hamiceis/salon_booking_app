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

  // Module Routes
  app.register(authRoutes, { prefix: "/api/auth" });
  // Also register oauth callback under generic oauth prefix if needed, or keep unified
  app.register(authRoutes, { prefix: "/api/oauth" });

  app.register(bookingRoutes, { prefix: "/api/bookings" });
  app.register(paymentRoutes, { prefix: "/api/payments" });
  app.register(reportsRoutes, { prefix: "/api/reports" });
  app.register(adminRoutes, { prefix: "/api/admin" });
  app.register(serviceRoutes, { prefix: "/api/services" });

  return { app, initSocket: () => initializeSocket(app) };
}
