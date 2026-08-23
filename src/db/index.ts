import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

/**
 * Validates that a string looks like a real PostgreSQL connection URL.
 * Prevents crashes if DATABASE_URL is set to a non-URL value (e.g. literal "DATABASE_URL").
 */
function isValidPgUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  // Must start with postgresql:// or postgres://
  if (!trimmed.startsWith("postgresql://") && !trimmed.startsWith("postgres://")) return false;
  // Must contain @ (user:pass@host)
  if (!trimmed.includes("@")) return false;
  // Must not be the literal variable name
  if (trimmed === "DATABASE_URL") return false;
  return true;
}

/**
 * Safe DB initialization.
 * If DATABASE_URL is not set or invalid, we create a client pointing to a placeholder
 * so that the module loads without errors. The isDbConfigured() check should be
 * called before any query to avoid runtime errors.
 */
function createDb() {
  if (isValidPgUrl(databaseUrl)) {
    try {
      const sql = neon(databaseUrl.trim());
      return drizzle(sql, { schema });
    } catch (err) {
      console.error("Failed to initialize database connection:", err);
    }
  }
  // Fallback: use placeholder so module loads without crashing
  const sql = neon("postgresql://placeholder:placeholder@localhost/placeholder");
  return drizzle(sql, { schema });
}

export const db = createDb();

/** Check if DATABASE_URL is configured and valid */
export function isDbConfigured(): boolean {
  return isValidPgUrl(databaseUrl);
}
