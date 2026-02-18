import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  // In production we might want to throw, but for dev/build tools sometimes we want to load without DB.
  // Although for Fastify startup, we definitely want to know if DB is missing.
  console.warn("WARNING: DATABASE_URL not set. Database operations will fail.");
}

const pool = new Pool({
  connectionString: connectionString,
});

// Configure Drizzle with the complete schema
export const db = drizzle(pool, { schema });

// Export the schema directly for convenience
export * from "./schema";
