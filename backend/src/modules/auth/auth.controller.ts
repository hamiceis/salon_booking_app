import { FastifyReply, FastifyRequest } from "fastify";
import { LoginInput, RegisterInput } from "./auth.schema";
import { authService, ONE_YEAR_MS } from "./auth.service";
import {
  getSessionCookieOptions,
  COOKIE_NAME,
} from "../../shared/utils/cookies";

export class AuthController {
  async login(req: FastifyRequest<{ Body: LoginInput }>, reply: FastifyReply) {
    try {
      const { sessionToken, user } = await authService.login(req.body);

      const cookieOptions = getSessionCookieOptions(req);

      reply.setCookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      return { user };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "Invalid email or password"
      ) {
        return reply.status(401).send({ error: error.message });
      }
      req.log.error(error);
      return reply.status(500).send({ error: "Login failed" });
    }
  }

  async register(
    req: FastifyRequest<{ Body: RegisterInput }>,
    reply: FastifyReply
  ) {
    try {
      const { sessionToken, user } = await authService.register(req.body);

      const cookieOptions = getSessionCookieOptions(req);

      reply.setCookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      return reply.status(201).send({ user });
    } catch (error) {
      if (error instanceof Error && error.message === "User already exists") {
        return reply.status(409).send({ error: error.message });
      }
      req.log.error(error);
      return reply.status(500).send({ error: "Registration failed" });
    }
  }

  async logout(req: FastifyRequest, reply: FastifyReply) {
    const cookieOptions = getSessionCookieOptions(req);
    reply.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
    return { success: true };
  }

  async getMe(req: FastifyRequest, reply: FastifyReply) {
    const token = req.cookies[COOKIE_NAME];

    if (!token) {
      return { user: null };
    }

    const payload = await authService.verifySessionToken(token);

    if (!payload) {
      // Limpa o cookie se o token for inválido
      const cookieOptions = getSessionCookieOptions(req);
      reply.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
      return { user: null };
    }

    // Retorna os dados do usuário do token (ou busca do banco se necessário)
    return {
      user: {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        name: "", // O payload pode não ter o nome; idealmente buscaríamos no banco ou adicionaríamos ao payload
        // Por enquanto, retornamos o que temos. O 'name' é usado na UI.
      },
    };

    // Buscar o usuário no banco é mais seguro para garantir dados atualizados
  }
}

export const authController = new AuthController();
