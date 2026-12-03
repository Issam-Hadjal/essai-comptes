// The database schema: one exported pgTable per table, with its columns, keys and
// indexes. After every change, npm run db:generate writes the migration in drizzle/,
// to commit with the change (see Storage in AGENTS.md). For instance:
//
//   import { integer, pgTable, text } from "drizzle-orm/pg-core";
//
//   export const notes = pgTable("notes", {
//     id: integer().primaryKey().generatedAlwaysAsIdentity(),
//     text: text().notNull(),
//   });
export {};
