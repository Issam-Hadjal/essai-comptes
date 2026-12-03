import { defineConfig } from "drizzle-kit";

// drizzle-kit generate writes the migrations, offline. drizzle-kit migrate applies them
// during the Vercel build only (vercel.json), on the direct address of the database.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
});
