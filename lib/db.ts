import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema";

// The database as queries see it: production or the dev preview on Vercel, a fresh
// PGlite database in the tests (lib/test-db.ts).
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

// One client per process. Next.js may load this file once per bundle (the pages, the
// route handlers): they share it through globalThis, so the process opens one pool, and
// the end-to-end tests' single connection is enough.
const shared = globalThis as typeof globalThis & { __database?: Database };

// The client, created at the first query: next build needs no database.
export function db(): Database {
  if (shared.__database) return shared.__database;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing: no database is connected to this environment.");
  const pool = new Pool({
    connectionString: url,
    // The end-to-end tests' PGlite database has a single connection.
    max: process.env.E2E_SINGLE_CONNECTION === "1" ? 1 : 10,
    // Idle connections close soon: a Vercel function may be suspended between requests.
    idleTimeoutMillis: 5_000,
  });
  // On Vercel, closes idle connections before the function is suspended; elsewhere, nothing.
  attachDatabasePool(pool);
  shared.__database = drizzle({ client: pool, schema });
  return shared.__database;
}
