// The server of the end-to-end tests (playwright.config.ts): a fresh PGlite database
// with every migration of drizzle/, served on a local port for the run, then the
// production build on it. Neither Neon nor a secret: the CI and a laptop run the same.
// Usage: node scripts/e2e-server.mjs <port of the application>
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const appPort = process.argv[2] ?? "3000";
const databasePort = Number(process.env.E2E_DATABASE_PORT ?? 5433);

const database = await PGlite.create();
await migrate(drizzle({ client: database }), { migrationsFolder: "drizzle" });
const server = new PGLiteSocketServer({ db: database, host: "127.0.0.1", port: databasePort });
await server.start();

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const app = spawn(process.execPath, [next, "start", "--port", appPort], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: `postgresql://postgres:postgres@127.0.0.1:${databasePort}/postgres`,
    // PGlite has a single connection: the application keeps only one (lib/db.ts).
    E2E_SINGLE_CONNECTION: "1",
  },
});

async function stop(code) {
  app.kill("SIGTERM");
  await server.stop();
  await database.close();
  process.exit(code);
}
process.on("SIGTERM", () => stop(0));
process.on("SIGINT", () => stop(0));
app.on("exit", (code) => stop(code ?? 1));
