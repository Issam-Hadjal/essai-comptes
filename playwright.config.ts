import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// End-to-end and accessibility tests, in a real browser, against the production
// build: run npm run build first, then npm run test:e2e.
const port = 3000;

// The emails of the accounts: the server writes each one as a JSON file in this folder
// (lib/email.ts), and the tests read their links there (e2e/mail.ts).
const mailDir = join(tmpdir(), "essai-comptes-e2e-mails");
process.env.MAIL_DIR = mailDir;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    locale: "fr-FR",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // A fresh PGlite database with every migration, then the production build on it.
    command: `node scripts/e2e-server.mjs ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    // Fixed test values, not secrets: the accounts run on this address, keep their
    // emails as files, and do not limit the many sign-ins of the tests. The provider
    // keys are fake: their buttons show, and no test presses them.
    env: {
      BETTER_AUTH_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: "secret-de-test-des-comptes-e2e-0123456789-abcdef",
      MAIL_DIR: mailDir,
      AUTH_RATE_LIMIT: "off",
      GOOGLE_CLIENT_ID: "e2e-google-client-id",
      GOOGLE_CLIENT_SECRET: "e2e-google-client-secret",
      MICROSOFT_CLIENT_ID: "e2e-microsoft-client-id",
      MICROSOFT_CLIENT_SECRET: "e2e-microsoft-client-secret",
    },
  },
});
