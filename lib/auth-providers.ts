import type { Provider } from "./auth-ui";

type Env = Record<string, string | undefined>;

// The sign-in providers whose keys this environment has, set by the owner in Vercel:
// Better Auth offers them (lib/auth.ts) and the pages show their buttons. Without keys
// (a laptop, the unit tests), they stay off. Only names leave this function.
export function providersFromEnv(env: Env = process.env): Provider[] {
  const providers: Provider[] = [];
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) providers.push("google");
  if (env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET) providers.push("microsoft");
  return providers;
}
