import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

// The emails the server kept as files (playwright.config.ts, lib/email.ts): the link of
// the n-th email to an address whose subject contains the given words, once it arrives.
export async function linkInEmail(to: string, subject: string, n = 1): Promise<string> {
  const folder = process.env.MAIL_DIR;
  if (!folder) throw new Error("MAIL_DIR is not set: run the tests through playwright.config.ts");
  for (let attempt = 0; attempt < 50; attempt++) {
    const found: { at: number; text: string }[] = [];
    for (const name of await readdir(folder).catch(() => [] as string[])) {
      const path = join(folder, name);
      let email: { to: string; subject: string; text: string };
      try {
        email = JSON.parse(await readFile(path, "utf8"));
      } catch {
        continue; // still being written: read at the next round
      }
      if (email.to === to && email.subject.includes(subject)) found.push({ at: (await stat(path)).mtimeMs, text: email.text });
    }
    if (found.length >= n) {
      const text = found.sort((a, b) => a.at - b.at)[n - 1].text;
      const link = text.match(/https?:\/\/\S+/);
      if (link) return link[0];
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`no email « ${subject} » (${n}) for ${to}`);
}
