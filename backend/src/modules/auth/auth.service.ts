import { db } from "../../shared/database";
import { user, account } from "../../shared/database/schema";
import { eq, and, isNull } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { hashPassword, comparePassword } from "../../shared/utils/password";
import { LoginInput, RegisterInput } from "./auth.schema";
import { env } from "../../config/env";
import { bookings } from "../../shared/database/schema";
import { nanoid } from "nanoid";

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
    const foundUser = await db.query.user.findFirst({
      where: eq(user.email, input.email),
    });

    if (!foundUser) {
      throw new Error("Invalid email or password");
    }

    // Find the credential account (email/password) for this user
    const credentialAccount = await db.query.account.findFirst({
      where: and(
        eq(account.userId, foundUser.id),
        eq(account.providerId, "credential"),
      ),
    });

    if (!credentialAccount?.password) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await comparePassword(
      input.password,
      credentialAccount.password,
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Update updatedAt
    await db
      .update(user)
      .set({ updatedAt: new Date() })
      .where(eq(user.id, foundUser.id));

    const sessionToken = await this.createSessionToken(
      foundUser.id,
      foundUser.email,
      foundUser.role,
    );

    return { sessionToken, user: foundUser };
  }

  async register(input: RegisterInput) {
    const existingUser = await db.query.user.findFirst({
      where: eq(user.email, input.email),
    });

    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await hashPassword(input.password);
    const userId = nanoid();
    const now = new Date();

    const [newUser] = await db
      .insert(user)
      .values({
        id: userId,
        name: input.name,
        email: input.email,
        emailVerified: false,
        role: input.role || "user",
        phone: input.phone,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    // Create the credential account entry
    await db.insert(account).values({
      id: nanoid(),
      accountId: userId,
      providerId: "credential",
      userId: userId,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    });

    // Auto-associate orphan bookings with matching email
    await db
      .update(bookings)
      .set({ userId: userId })
      .where(
        and(eq(bookings.customerEmail, input.email), isNull(bookings.userId)),
      );

    const sessionToken = await this.createSessionToken(
      newUser.id,
      newUser.email,
      newUser.role,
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
    } catch {
      return null;
    }
  }

  async logout() {
    return true;
  }
}

export const authService = new AuthService();
