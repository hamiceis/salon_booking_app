import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(1),
  FRONTEND_URL: z.url().default("http://localhost:5173"), // Usado pelo backend para redirects do Stripe
  STRIPE_SECRET_KEY: z.string().min(1).default("sk_test_mock"),
  STRIPE_WEBHOOK_SECRET: z.string().min(1).default("whsec_mock"),
  STRIPE_PUBLIC_KEY: z.string().min(1).default("pk_test_mock"),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Invalid environment variables:", _env.error.format());
  throw new Error("Invalid environment variables");
}

export const env = _env.data;
