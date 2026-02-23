import { afterAll, beforeAll, vi } from "vitest";

process.env.DATABASE_URL = "postgres://mock:mock@localhost:5432/mock";
process.env.JWT_SECRET = "mock_secret_key_for_testing_only_123";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.STRIPE_SECRET_KEY = "sk_test_mock";
process.env.STRIPE_PUBLIC_KEY = "pk_test_mock";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_mock";
process.env.PORT = "3000";

// Mock global variables or setups needed before all tests
beforeAll(() => {
  // Silence typical console.logs if needed
  // console.log = vi.fn();
});

afterAll(() => {
  vi.restoreAllMocks();
});
