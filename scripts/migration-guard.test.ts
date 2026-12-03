// @vitest-environment node
import { describe, expect, it } from "vitest";
import { decide } from "./migration-guard.mjs";

const url = "postgresql://user:secret@ep-essai-123.eu-central-1.aws.neon.tech/neondb?sslmode=require";

describe("the migration guard", () => {
  it("lets production and the dev preview migrate", () => {
    for (const [VERCEL_ENV, VERCEL_GIT_COMMIT_REF] of [
      ["production", "production"],
      ["production", "main"],
      ["preview", "dev"],
    ]) {
      const d = decide({ VERCEL_ENV, VERCEL_GIT_COMMIT_REF, DATABASE_URL_UNPOOLED: url });
      expect(d.allowed).toBe(true);
      expect(d.lines[0]).toContain("base ep-essai-123");
    }
  });

  it("stops every other build, main included", () => {
    for (const [VERCEL_ENV, VERCEL_GIT_COMMIT_REF] of [
      ["preview", "main"],
      ["preview", "feat/1-essai"],
      ["development", "dev"],
      [undefined, undefined],
    ]) {
      const d = decide({ VERCEL_ENV, VERCEL_GIT_COMMIT_REF, DATABASE_URL: url });
      expect(d.allowed).toBe(false);
      expect(d.reason).toMatch(/^ARRÊT : ce build/);
    }
  });

  it("stops a production build without a database, and says what to do", () => {
    const d = decide({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main" });
    expect(d.allowed).toBe(false);
    expect(d.reason).toContain("aucune base n'est branchée sur production");
  });

  it("shows the names of the variables, never their values", () => {
    const d = decide({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "dev", DATABASE_URL: url, PGPASSWORD: "secret" });
    expect(d.lines.join("\n")).not.toContain("secret");
    expect(d.lines[1]).toBe("garde : variables de base présentes : DATABASE_URL, PGPASSWORD.");
  });
});
