import { db } from "../../shared/database";
import { users } from "../../shared/database/schema";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose"; // Import jwtVerify
import { hashPassword, comparePassword } from "../../shared/utils/password";
import { LoginInput, RegisterInput } from "./auth.schema";
import { env } from "../../config/env";

export const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export class AuthService {
  private getSessionSecret() {
    return new TextEncoder().encode(env.JWT_SECRET);
  }

  async createSessionToken(userId: string, email: string, role: string) {
    const issuedAt = Date.now();
    const expirationSeconds = Math.floor((issuedAt + ONE_YEAR_MS) / 1000);
    const secretKey = this.getSessionSecret();

    return new SignJWT({
      userId,
      email,
      role,
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
  }

  async login(input: LoginInput) {
    const user = await db.query.users.findFirst({
      where: eq(users.email, input.email),
    });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await comparePassword(
      input.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Update last signed in
    await db
      .update(users)
      .set({ lastSignedIn: new Date() })
      .where(eq(users.id, user.id));

    const sessionToken = await this.createSessionToken(
      user.id,
      user.email,
      user.role
    );

    return { sessionToken, user };
  }

  async register(input: RegisterInput) {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, input.email),
    });

    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await hashPassword(input.password);

    const [newUser] = await db
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        role: input.role || "user",
      })
      .returning();

    const sessionToken = await this.createSessionToken(
      newUser.id,
      newUser.email,
      newUser.role
    );

    return { sessionToken, user: newUser };
  }

  async verifySessionToken(token: string) {
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(token, secretKey, {
        algorithms: ["HS256"],
      });
      return payload as { userId: string; email: string; role: string };
    } catch (error) {
      return null;
    }
  }

  async logout() {
    return true;
  }
}

export const authService = new AuthService();
