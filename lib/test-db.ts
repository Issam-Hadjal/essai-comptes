import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "./schema";

// A fresh database for a test: PGlite, a real Postgres inside the test process, with
// every migration of drizzle/ applied. No server, no network, no secret. It fits every
// function that takes a Database (lib/db.ts).
export async function testDb() {
  const base = drizzle({ client: new PGlite(), schema });
  await migrate(base, { migrationsFolder: "drizzle" });
  return base;
}
