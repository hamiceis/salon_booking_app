import { FastifyReply, FastifyRequest } from "fastify";
import { db } from "../../shared/database";
import { user } from "../../shared/database/schema";
import { eq } from "drizzle-orm";
import { COOKIE_NAME } from "../../shared/utils/cookies";
import { jwtVerify } from "jose";
import { env } from "../../config/env";

export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  const token = req.cookies[COOKIE_NAME];

  if (!token) {
    return reply.status(401).send({ error: "Unauthorized: No token provided" });
  }

  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    if (!payload.userId) {
      return reply
        .status(401)
        .send({ error: "Unauthorized: Invalid token payload" });
    }

    // Fetch user to check role
    const foundUser = await db.query.user.findFirst({
      where: eq(user.id, String(payload.userId)),
    });

    if (!foundUser) {
      return reply.status(401).send({ error: "Unauthorized: User not found" });
    }

    if (foundUser.role !== "admin") {
      return reply.status(403).send({ error: "Forbidden: Admin access only" });
    }

    // Attach user to request for use in controller
    req.user = foundUser;
  } catch {
    return reply.status(401).send({ error: "Unauthorized: Invalid token" });
  }
}

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const token = req.cookies[COOKIE_NAME];

  if (!token) {
    return reply.status(401).send({ error: "Unauthorized: No token provided" });
  }

  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    if (!payload.userId) {
      return reply
        .status(401)
        .send({ error: "Unauthorized: Invalid token payload" });
    }

    const foundUser = await db.query.user.findFirst({
      where: eq(user.id, String(payload.userId)),
    });

    if (!foundUser) {
      return reply.status(401).send({ error: "Unauthorized: User not found" });
    }

    req.user = foundUser;
  } catch {
    return reply.status(401).send({ error: "Unauthorized: Invalid token" });
  }
}

// Add user type to FastifyRequest
declare module "fastify" {
  interface FastifyRequest {
    user?: typeof user.$inferSelect;
  }
}
