import { describe, it, expect, vi, beforeEach } from "vitest";
import { authService } from "../auth.service";
import { db } from "../../../shared/database";

vi.mock("../../../shared/database", () => ({
  db: {
    query: {
      user: {
        findFirst: vi.fn(),
      },
      account: {
        findFirst: vi.fn(),
      },
    },
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([]),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    }),
  },
}));

vi.mock("../../../shared/utils/password", () => ({
  hashPassword: vi.fn().mockResolvedValue("hashed_password"),
  comparePassword: vi.fn(),
}));

vi.mock("../../../config/env", () => ({
  env: {
    JWT_SECRET: "test-secret-key-for-testing-purposes-only",
  },
}));

describe("AuthService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("login", () => {
    it("should throw error if user not found", async () => {
      vi.mocked(db.query.user.findFirst).mockResolvedValueOnce(undefined);

      await expect(
        authService.login({ email: "test@test.com", password: "123456" }),
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw error if no credential account found", async () => {
      vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
        id: "user-1",
        email: "test@test.com",
        role: "admin",
      } as any);

      vi.mocked(db.query.account.findFirst).mockResolvedValueOnce(undefined);

      await expect(
        authService.login({ email: "test@test.com", password: "123456" }),
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw error if password is invalid", async () => {
      const { comparePassword } =
        await import("../../../shared/utils/password");

      vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
        id: "user-1",
        email: "test@test.com",
        role: "admin",
      } as any);

      vi.mocked(db.query.account.findFirst).mockResolvedValueOnce({
        id: "acc-1",
        password: "hashed",
        providerId: "credential",
      } as any);

      vi.mocked(comparePassword).mockResolvedValueOnce(false);

      await expect(
        authService.login({ email: "test@test.com", password: "wrong" }),
      ).rejects.toThrow("Invalid email or password");
    });
  });

  describe("register", () => {
    it("should throw error if user already exists", async () => {
      vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
        id: "existing",
        email: "test@test.com",
      } as any);

      await expect(
        authService.register({
          name: "Test",
          email: "test@test.com",
          password: "123456",
        }),
      ).rejects.toThrow("User already exists");
    });
  });

  describe("verifySessionToken", () => {
    it("should return null for invalid token", async () => {
      const result = await authService.verifySessionToken("invalid-token");
      expect(result).toBeNull();
    });
  });
});
