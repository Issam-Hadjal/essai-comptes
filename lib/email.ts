import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Resend } from "resend";

// One email, as the application writes it: French text and its HTML version.
export type Email = { to: string; subject: string; text: string; html: string };
export type Mailer = (email: Email) => Promise<void>;

// The sender. Without a domain of the owner verified in Resend, Resend sends from its
// test address, and only to the address of the Resend account. MAIL_FROM replaces it
// once a domain is verified ("Name <no-reply@domain>").
export const TEST_SENDER = "Essai Comptes <onboarding@resend.dev>";

type Env = Record<string, string | undefined>;

// How this environment sends emails:
// - with RESEND_API_KEY (production and the dev preview, set in Vercel): through Resend;
// - with MAIL_DIR, outside Vercel (the end-to-end tests): each email becomes a JSON
//   file in that folder, which the tests read;
// - otherwise: sending fails with a clear message, never in silence.
export function mailer(env: Env = process.env): Mailer {
  const key = env.RESEND_API_KEY;
  if (key) {
    const resend = new Resend(key);
    const from = env.MAIL_FROM || TEST_SENDER;
    return async (email) => {
      const { error } = await resend.emails.send({ from, ...email });
      if (error) throw new Error(`Resend refused the email: ${error.name}: ${error.message}`);
    };
  }
  const folder = env.MAIL_DIR;
  if (folder && !env.VERCEL) {
    return async (email) => {
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, `${randomUUID()}.json`), JSON.stringify(email));
    };
  }
  return async () => {
    throw new Error("RESEND_API_KEY is missing: this environment cannot send emails.");
  };
}
