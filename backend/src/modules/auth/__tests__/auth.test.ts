import { describe, it, expect, vi, beforeEach } from "vitest";
import { authService } from "../auth.service";
import { db } from "../../../shared/database";
import { comparePassword, hashPassword } from "../../../shared/utils/password";

// Mocking dependencies
vi.mock("../../../shared/database", () => ({
  db: {
    query: {
      users: {
        findFirst: vi.fn(),
      },
    },
    insert: vi.fn(() => ({
      values: vi.fn(() => ({
        returning: vi.fn(),
      })),
    })),
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn(),
      })),
    })),
  },
}));

vi.mock("../../../shared/utils/password", () => ({
  comparePassword: vi.fn(),
  hashPassword: vi.fn(),
}));

describe("AuthService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("login", () => {
    it("should throw error if user not found", async () => {
      vi.mocked(db.query.users.findFirst).mockResolvedValueOnce(undefined);

      await expect(
        authService.login({ email: "test@test.com", password: "password" }),
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw error if password is invalid", async () => {
      vi.mocked(db.query.users.findFirst).mockResolvedValueOnce({
        id: "1",
        email: "test@test.com",
        password: "hashed_password",
        role: "user",
      } as any);
      vi.mocked(comparePassword).mockResolvedValueOnce(false);

      await expect(
        authService.login({
          email: "test@test.com",
          password: "wrong_password",
        }),
      ).rejects.toThrow("Invalid email or password");
    });

    it("should succeed with valid credentials", async () => {
      vi.mocked(db.query.users.findFirst).mockResolvedValueOnce({
        id: "1",
        email: "test@test.com",
        password: "hashed_password",
        role: "user",
      } as any);
      vi.mocked(comparePassword).mockResolvedValueOnce(true);

      const result = await authService.login({
        email: "test@test.com",
        password: "correct_password",
      });

      expect(result).toHaveProperty("sessionToken");
      expect(result).toHaveProperty("user");
      expect(result.user.email).toBe("test@test.com");
    });
  });

  describe("register", () => {
    it("should throw error if user already exists", async () => {
      vi.mocked(db.query.users.findFirst).mockResolvedValueOnce({
        id: "1",
        email: "test@test.com",
      } as any);

      await expect(
        authService.register({
          name: "Test",
          email: "test@test.com",
          password: "password",
        }),
      ).rejects.toThrow("User already exists");
    });

    it("should create new user and return session token", async () => {
      vi.mocked(db.query.users.findFirst).mockResolvedValueOnce(undefined);
      vi.mocked(hashPassword).mockResolvedValueOnce("hashed_password");

      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValueOnce([
            {
              id: "new_id",
              email: "new@test.com",
              name: "New User",
              role: "user",
            },
          ]),
        }),
      });

      // Injecting the mock deeply
      db.insert = mockInsert as any;

      const result = await authService.register({
        name: "New User",
        email: "new@test.com",
        password: "password",
      });

      expect(result).toHaveProperty("sessionToken");
      expect(result.user.email).toBe("new@test.com");
    });
  });
});
