import { FastifyInstance } from "fastify";
import { authController } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";

export async function authRoutes(app: FastifyInstance) {
  app.post(
    "/login",
    {
      schema: {
        body: loginSchema,
        tags: ["Auth"],
      },
    },
    authController.login.bind(authController)
  );

  app.post(
    "/register",
    {
      schema: {
        body: registerSchema,
        tags: ["Auth"],
      },
    },
    authController.register.bind(authController)
  );

  app.post(
    "/logout",
    {
      schema: {
        tags: ["Auth"],
      },
    },
    authController.logout.bind(authController)
  );

  app.get(
    "/me",
    {
      schema: {
        tags: ["Auth"],
      },
    },
    authController.getMe.bind(authController)
  );
}
