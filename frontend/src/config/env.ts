import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.url().default("http://localhost:3000"),
  VITE_APP_ID: z.string().optional(),
  VITE_OAUTH_PORTAL_URL: z.url().optional(),
  VITE_STRIPE_PUBLIC_KEY: z.string().default("pk_test_mock"),
});

const _env = envSchema.safeParse(import.meta.env);

if (!_env.success) {
  console.error(
    "❌ Invalid frontend environment variables:",
    _env.error.format()
  );
  throw new Error("Invalid frontend environment variables");
}

export const env = _env.data;
