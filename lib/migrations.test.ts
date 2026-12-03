// @vitest-environment node
import { readFileSync } from "node:fs";
import { generateDrizzleJson, generateMigration } from "drizzle-kit/api";
import { describe, expect, it } from "vitest";
import * as schema from "./schema";

// Every change to lib/schema.ts comes with its migration in drizzle/: otherwise this test
// fails, and npm run db:generate writes it. No database is needed.
describe("the migrations", () => {
  it("cover the whole schema", async () => {
    const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
    const last = journal.entries.at(-1);
    const previous = last
      ? JSON.parse(readFileSync(`drizzle/meta/${String(last.idx).padStart(4, "0")}_snapshot.json`, "utf8"))
      : generateDrizzleJson({});
    const missing = await generateMigration(previous, generateDrizzleJson(schema, previous.id));
    expect(missing, "a migration is missing: run npm run db:generate").toEqual([]);
  });
});
