import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Validate required environment variables
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Create the HTTP client for edge runtime
const sql = neon(process.env.DATABASE_URL);

// Create the Drizzle database instance with schema
export const db = drizzle(sql, { schema });

// Export types for convenience
export type Database = typeof db;
export { schema };
