import { waitUntil } from "@vercel/functions";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APP_NAME, resetPasswordEmail, verificationEmail } from "./auth-emails";
import { PASSWORD_MIN_LENGTH } from "./auth-ui";
import { db, type Database } from "./db";
import { mailer, type Mailer } from "./email";
import * as schema from "./schema";

// The accounts, with Better Auth: email and password, the address verified before the
// first sign-in, the forgotten password, and a rate limit kept in the database. Its
// routes live under /api/auth (app/api/auth/[...all]/route.ts). See Accounts in
// AGENTS.md.

type Env = Record<string, string | undefined>;

// The address Better Auth builds its links with (verification, reset) and the origins
// it trusts. BETTER_AUTH_URL wins (on a laptop, in the end-to-end tests). On Vercel,
// the host of the request, among the production domain, the branch address and the
// deployment address that Vercel gives to this deployment.
export function siteFromEnv(env: Env = process.env): {
  baseURL: BetterAuthOptions["baseURL"];
  trustedOrigins: string[];
} {
  if (env.BETTER_AUTH_URL) {
    return { baseURL: env.BETTER_AUTH_URL, trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin] };
  }
  const hosts = [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_BRANCH_URL, env.VERCEL_URL].filter(
    (host): host is string => Boolean(host),
  );
  if (hosts.length === 0) return { baseURL: undefined, trustedOrigins: [] };
  return {
    baseURL: { allowedHosts: hosts, protocol: "https", fallback: `https://${hosts[0]}` },
    trustedOrigins: hosts.map((host) => `https://${host}`),
  };
}

export type AuthSetup = {
  database: Database;
  mailer: Mailer;
  // The tests give a fixed secret; the application reads BETTER_AUTH_SECRET, set in Vercel.
  secret?: string;
  env?: Env;
  // On Vercel, emails leave after the response (waitUntil): an answer that does not wait
  // for the email says nothing about whether the account exists.
  background?: (task: Promise<unknown>) => void;
};

export function createAuth({ database, mailer: send, secret, env = process.env, background }: AuthSetup) {
  const { baseURL, trustedOrigins } = siteFromEnv(env);
  // The end-to-end tests sign in many times from one address: they turn the limit off.
  // Never on Vercel.
  const limited = !(env.AUTH_RATE_LIMIT === "off" && !env.VERCEL);
  return betterAuth({
    appName: APP_NAME,
    baseURL,
    trustedOrigins,
    secret: secret ?? env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(database, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: 128,
      // A new password signs every other device out.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await send(resetPasswordEmail({ to: user.email, name: user.name, url }));
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      // A sign-in with an address not yet verified sends a new link.
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await send(verificationEmail({ to: user.email, name: user.name, url }));
      },
    },
    rateLimit: {
      enabled: limited,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 3 },
        "/request-password-reset": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 3 },
      },
    },
    advanced: background ? { backgroundTasks: { handler: background } } : {},
    telemetry: { enabled: false },
    // Server Actions that sign out set their cookies through it; it stays last.
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let instance: Auth | undefined;

// The application's accounts, created at the first request: next build needs neither
// the database nor the secret.
export function auth(): Auth {
  instance ??= createAuth({ database: db(), mailer: mailer(), background: waitUntil });
  return instance;
}
