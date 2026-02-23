import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { user as userTable } from "./src/shared/database/schema";
import fs from "fs";
import path from "path";

// Manually load .env
try {
  const envPath = path.resolve(process.cwd(), "../.env");
  console.log("Check path:", envPath);
  const envFile = fs.readFileSync(envPath, "utf8");
  envFile.split("\n").forEach((line) => {
    const [key, value] = line.split("=");
    if (key && value) {
      process.env[key.trim()] = value.trim();
    }
  });
} catch (e) {
  console.log("Could not load .env file manually:", e);
}

const { Pool } = pg;

async function checkUsers() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL not found in environment");
    return;
  }

  const pool = new Pool({
    connectionString,
  });

  const db = drizzle(pool);

  try {
    const allUsers = await db.select().from(userTable);
    console.log("Existing Users:", JSON.stringify(allUsers, null, 2));
  } catch (error) {
    console.error("Error fetching users:", error);
  } finally {
    await pool.end();
  }
}

checkUsers();
