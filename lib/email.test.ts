// @vitest-environment node
import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mailer } from "./email";

const email = { to: "ada@example.com", subject: "Sujet", text: "Texte", html: "<p>Texte</p>" };

describe("mailer", () => {
  it("keeps each email as a file when MAIL_DIR is set, outside Vercel", async () => {
    const folder = await mkdtemp(join(tmpdir(), "mails-"));
    await mailer({ MAIL_DIR: folder })(email);
    const files = await readdir(folder);
    expect(files).toHaveLength(1);
    expect(JSON.parse(await readFile(join(folder, files[0]), "utf8"))).toEqual(email);
  });

  it("never writes files on Vercel, and says why nothing is sent", async () => {
    const folder = await mkdtemp(join(tmpdir(), "mails-"));
    await expect(mailer({ MAIL_DIR: folder, VERCEL: "1" })(email)).rejects.toThrow("RESEND_API_KEY is missing");
    expect(await readdir(folder)).toEqual([]);
  });

  it("fails loudly without a way to send", async () => {
    await expect(mailer({})(email)).rejects.toThrow("RESEND_API_KEY is missing");
  });
});
