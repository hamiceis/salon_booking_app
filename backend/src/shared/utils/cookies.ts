import { CookieSerializeOptions } from "@fastify/cookie";
import { FastifyRequest } from "fastify";
import { env } from "../../config/env";

export const COOKIE_NAME = "session_token";

export function getSessionCookieOptions(
  req: FastifyRequest
): CookieSerializeOptions {
  const isProduction = env.NODE_ENV === "production";
  // Force secure=false in development locally to avoid issues with localhost/http
  const isSecure = isProduction;

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
  };
}
