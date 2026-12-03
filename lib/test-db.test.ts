// @vitest-environment node
import { readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import type { Database } from "./db";
import { testDb } from "./test-db";

describe("the test database", () => {
  it("has every migration of drizzle/ applied", async () => {
    const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
    const base = await testDb();
    const { rows } = await base.execute<{ n: number }>(
      sql`select count(*)::int as n from drizzle.__drizzle_migrations`,
    );
    expect(rows[0].n).toBe(journal.entries.length);
  });

  it("fits a function that takes a Database", async () => {
    const answer = async (base: Database) => base.execute(sql`select 1`);
    await expect(answer(await testDb())).resolves.toBeDefined();
  });

  it("rolls a failed transaction back entirely", async () => {
    const base = await testDb();
    await base.execute(sql`create table essai (n integer)`);
    await expect(
      base.transaction(async (tx) => {
        await tx.execute(sql`insert into essai values (1)`);
        tx.rollback();
      }),
    ).rejects.toThrow();
    const { rows } = await base.execute<{ n: number }>(sql`select count(*)::int as n from essai`);
    expect(rows[0].n).toBe(0);
  });
});
