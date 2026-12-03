// @vitest-environment node
import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createAuth, microsoftEmailVerified, refusesSignUp, siteFromEnv } from "./auth";
import { providersFromEnv } from "./auth-providers";
import type { Email } from "./email";
import { testDb } from "./test-db";

// The accounts end to end on PGlite, through the routes the browser calls: sign-up,
// the verification link, sign-in, the forgotten password, the rate limit. The emails
// stay in memory. Fixed test values only: no secret, no network.
const BASE = "http://localhost:3000";
const SECRET = "secret-de-test-des-comptes-0123456789-abcdef";
const PASSWORD = "un mot de passe assez long";

async function setup(env: Record<string, string> = { AUTH_RATE_LIMIT: "off" }) {
  const database = await testDb();
  const mails: Email[] = [];
  const auth = createAuth({
    database,
    mailer: async (email) => {
      mails.push(email);
    },
    secret: SECRET,
    env: { BETTER_AUTH_URL: BASE, ...env },
  });

  async function call(path: string, options: { body?: unknown; cookie?: string } = {}) {
    const headers = new Headers({ origin: BASE });
    if (options.body !== undefined) headers.set("content-type", "application/json");
    if (options.cookie) headers.set("cookie", options.cookie);
    const url = path.startsWith("http") ? path : `${BASE}/api/auth${path}`;
    return auth.handler(
      new Request(url, {
        method: options.body === undefined ? "GET" : "POST",
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      }),
    );
  }

  async function signUp(email: string, password = PASSWORD) {
    return call("/sign-up/email", { body: { name: "Ada", email, password, callbackURL: "/email-verified" } });
  }

  async function signIn(email: string, password = PASSWORD) {
    return call("/sign-in/email", { body: { email, password, callbackURL: "/account" } });
  }

  // A member whose address is verified, signed in: the cookie of their session.
  async function verifiedMember(email: string) {
    await signUp(email);
    const verified = await call(linkIn(mails.at(-1)!));
    return cookieOf(verified);
  }

  async function count(table: string) {
    const { rows } = await database.execute<{ n: number }>(sql.raw(`select count(*)::int as n from "${table}"`));
    return rows[0].n;
  }

  return { auth, mails, call, signUp, signIn, verifiedMember, count };
}

function linkIn(email: Email): string {
  const found = email.text.match(/https?:\/\/\S+/);
  if (!found) throw new Error(`no link in « ${email.subject} »`);
  return found[0];
}

function cookieOf(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

describe("sign-up", () => {
  it("creates the account without a session, and sends the verification link", async () => {
    const { signUp, mails } = await setup();
    const response = await signUp("ada@example.com");
    expect(response.status).toBe(200);
    expect(cookieOf(response)).not.toContain("session_token");
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toBe("ada@example.com");
    expect(mails[0].subject).toContain("Confirmez votre adresse");
    expect(linkIn(mails[0])).toContain(`${BASE}/api/auth/verify-email?token=`);
    expect(linkIn(mails[0])).toContain("callbackURL=%2Femail-verified");
  });

  it("refuses a password shorter than 12 characters, without email", async () => {
    const { signUp, mails } = await setup();
    const response = await signUp("ada@example.com", "court");
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe("PASSWORD_TOO_SHORT");
    expect(mails).toHaveLength(0);
  });

  it("answers for a taken address as for a new one, without a second account", async () => {
    const { signUp, count } = await setup();
    const first = await signUp("ada@example.com");
    const second = await signUp("ada@example.com");
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(await count("user")).toBe(1);
  });
});

describe("the verification of the address", () => {
  it("is required before the first sign-in, which sends a new link", async () => {
    const { signUp, signIn, mails } = await setup();
    await signUp("ada@example.com");
    const response = await signIn("ada@example.com");
    expect(response.status).toBe(403);
    expect((await response.json()).code).toBe("EMAIL_NOT_VERIFIED");
    expect(mails).toHaveLength(2);
    expect(linkIn(mails[1])).toContain("callbackURL=%2Faccount");
  });

  it("verifies the address through the link, signs in, and leads to /email-verified", async () => {
    const { signUp, call, mails } = await setup();
    await signUp("ada@example.com");
    const response = await call(linkIn(mails[0]));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/email-verified");
    const session = await call("/get-session", { cookie: cookieOf(response) });
    const body = await session.json();
    expect(body.user.email).toBe("ada@example.com");
    expect(body.user.emailVerified).toBe(true);
  });

  it("leads to /email-verified with the error when the link is wrong", async () => {
    const { call } = await setup();
    const response = await call("/verify-email?token=faux&callbackURL=%2Femail-verified");
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/email-verified?error=INVALID_TOKEN");
  });
});

describe("sign-in", () => {
  it("opens a session once the address is verified", async () => {
    const { verifiedMember, signIn, call } = await setup();
    await verifiedMember("ada@example.com");
    const response = await signIn("ada@example.com");
    expect(response.status).toBe(200);
    const session = await call("/get-session", { cookie: cookieOf(response) });
    expect((await session.json()).user.email).toBe("ada@example.com");
  });

  it("refuses a wrong password", async () => {
    const { verifiedMember, signIn } = await setup();
    await verifiedMember("ada@example.com");
    const response = await signIn("ada@example.com", "pas le bon mot de passe");
    expect(response.status).toBe(401);
    expect((await response.json()).code).toBe("INVALID_EMAIL_OR_PASSWORD");
  });

  it("signs out", async () => {
    const { verifiedMember, call } = await setup();
    const cookie = await verifiedMember("ada@example.com");
    expect((await call("/sign-out", { body: {}, cookie })).status).toBe(200);
    expect(await (await call("/get-session", { cookie })).json()).toBeNull();
  });
});

describe("the forgotten password", () => {
  it("sends a link that leads to /reset-password, then changes the password and signs every device out", async () => {
    const { verifiedMember, call, signIn, mails } = await setup();
    const before = await verifiedMember("ada@example.com");
    const asked = await call("/request-password-reset", {
      body: { email: "ada@example.com", redirectTo: "/reset-password" },
    });
    expect(asked.status).toBe(200);
    const email = mails.at(-1)!;
    expect(email.subject).toContain("Réinitialisez votre mot de passe");
    const landing = await call(linkIn(email));
    expect(landing.status).toBe(302);
    const location = new URL(landing.headers.get("location")!, BASE);
    expect(location.pathname).toBe("/reset-password");
    const token = location.searchParams.get("token")!;
    const reset = await call("/reset-password", { body: { token, newPassword: "un tout nouveau mot de passe" } });
    expect(reset.status).toBe(200);
    expect((await signIn("ada@example.com")).status).toBe(401);
    expect((await signIn("ada@example.com", "un tout nouveau mot de passe")).status).toBe(200);
    expect(await (await call("/get-session", { cookie: before })).json()).toBeNull();
  });

  it("answers for an unknown address as for a known one, without email", async () => {
    const { call, mails } = await setup();
    const response = await call("/request-password-reset", {
      body: { email: "personne@example.com", redirectTo: "/reset-password" },
    });
    expect(response.status).toBe(200);
    expect(mails).toHaveLength(0);
  });

  it("refuses a link used twice", async () => {
    const { verifiedMember, call, mails } = await setup();
    await verifiedMember("ada@example.com");
    await call("/request-password-reset", { body: { email: "ada@example.com", redirectTo: "/reset-password" } });
    const location = new URL((await call(linkIn(mails.at(-1)!))).headers.get("location")!, BASE);
    const token = location.searchParams.get("token")!;
    expect((await call("/reset-password", { body: { token, newPassword: "un tout nouveau mot de passe" } })).status).toBe(200);
    const again = await call("/reset-password", { body: { token, newPassword: "encore un autre mot de passe" } });
    expect(again.status).toBe(400);
    expect((await again.json()).code).toBe("INVALID_TOKEN");
  });
});

describe("the rate limit", () => {
  it("stops a sixth sign-in in a minute, with its counters in the database", async () => {
    const { verifiedMember, signIn, count } = await setup({});
    await verifiedMember("ada@example.com");
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await signIn("ada@example.com", "pas le bon mot de passe")).status);
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
    expect(await count("rate_limit")).toBeGreaterThan(0);
  });
});

describe("siteFromEnv", () => {
  it("takes BETTER_AUTH_URL first", () => {
    expect(siteFromEnv({ BETTER_AUTH_URL: "http://localhost:3000", VERCEL_URL: "x.vercel.app" })).toEqual({
      baseURL: "http://localhost:3000",
      trustedOrigins: ["http://localhost:3000"],
    });
  });

  it("trusts the addresses Vercel gives to this deployment, in https", () => {
    const site = siteFromEnv({
      VERCEL_PROJECT_PRODUCTION_URL: "essai.vercel.app",
      VERCEL_BRANCH_URL: "essai-git-dev.vercel.app",
      VERCEL_URL: "essai-abc123.vercel.app",
    });
    expect(site.baseURL).toEqual({
      allowedHosts: ["essai.vercel.app", "essai-git-dev.vercel.app", "essai-abc123.vercel.app"],
      protocol: "https",
      fallback: "https://essai.vercel.app",
    });
    expect(site.trustedOrigins).toEqual([
      "https://essai.vercel.app",
      "https://essai-git-dev.vercel.app",
      "https://essai-abc123.vercel.app",
    ]);
  });

  it("leaves the address to the request elsewhere", () => {
    expect(siteFromEnv({})).toEqual({ baseURL: undefined, trustedOrigins: [] });
  });
});

// Google and Microsoft: fake keys, and only the first leg, which builds the address of
// the provider on our side. The answer of the provider needs the real services.
const KEYS = {
  GOOGLE_CLIENT_ID: "id-google",
  GOOGLE_CLIENT_SECRET: "secret-google",
  MICROSOFT_CLIENT_ID: "id-microsoft",
  MICROSOFT_CLIENT_SECRET: "secret-microsoft",
};
const ON_VERCEL = {
  VERCEL_PROJECT_PRODUCTION_URL: "essai.vercel.app",
  VERCEL_BRANCH_URL: "essai-git-dev.vercel.app",
  VERCEL_URL: "essai-abc123.vercel.app",
};

async function providerAddress(provider: string, site: string, env: Record<string, string>) {
  const auth = createAuth({ database: await testDb(), mailer: async () => {}, secret: SECRET, env });
  const response = await auth.handler(
    new Request(`${site}/api/auth/sign-in/social`, {
      method: "POST",
      headers: { origin: site, "content-type": "application/json" },
      body: JSON.stringify({ provider, callbackURL: `${site}/account` }),
    }),
  );
  return { status: response.status, body: await response.json() };
}

describe("providersFromEnv", () => {
  it("offers a provider only with both of its keys", () => {
    expect(providersFromEnv({})).toEqual([]);
    expect(providersFromEnv({ GOOGLE_CLIENT_ID: "id" })).toEqual([]);
    expect(providersFromEnv({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s" })).toEqual(["google"]);
    expect(providersFromEnv(KEYS)).toEqual(["google", "microsoft"]);
  });
});

describe("Google and Microsoft", () => {
  it("are off without their keys", async () => {
    const { status } = await providerAddress("google", BASE, { BETTER_AUTH_URL: BASE });
    expect(status).toBe(404);
  });

  it("send a visitor of production to the provider, back to production", async () => {
    const { body } = await providerAddress("google", "https://essai.vercel.app", { ...KEYS, ...ON_VERCEL });
    const url = new URL(body.url);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("client_id")).toBe("id-google");
    expect(url.searchParams.get("redirect_uri")).toBe("https://essai.vercel.app/api/auth/callback/google");
    expect(url.searchParams.get("prompt")).toBe("select_account");
  });

  it("send a visitor of the dev preview back through production (OAuth Proxy)", async () => {
    const { body } = await providerAddress("google", "https://essai-git-dev.vercel.app", { ...KEYS, ...ON_VERCEL });
    const url = new URL(body.url);
    expect(url.searchParams.get("redirect_uri")).toBe("https://essai.vercel.app/api/auth/callback/google");
    // The state carries, encrypted, what production needs to send the answer back here.
    expect(url.searchParams.get("state")?.length).toBeGreaterThan(200);
  });

  it("send Microsoft's visitors to the endpoint of every account", async () => {
    const { body } = await providerAddress("microsoft", "https://essai-git-dev.vercel.app", { ...KEYS, ...ON_VERCEL });
    const url = new URL(body.url);
    expect(url.origin + url.pathname).toBe("https://login.microsoftonline.com/common/oauth2/v2.0/authorize");
    expect(url.searchParams.get("client_id")).toBe("id-microsoft");
    expect(url.searchParams.get("redirect_uri")).toBe("https://essai.vercel.app/api/auth/callback/microsoft");
  });
});

describe("microsoftEmailVerified", () => {
  it("trusts the address when Microsoft vouches for it", () => {
    expect(microsoftEmailVerified({ email: "ada@example.com", xms_edov: true })).toBe(true);
    expect(microsoftEmailVerified({ email: "ada@example.com", xms_edov: "1" })).toBe(true);
    expect(microsoftEmailVerified({ email: "ada@example.com", verified_primary_email: ["ada@example.com"] })).toBe(true);
    expect(microsoftEmailVerified({ email: "ada@example.com", verified_secondary_email: ["ada@example.com"] })).toBe(true);
  });

  it("does not trust the email claim alone", () => {
    expect(microsoftEmailVerified({ email: "ada@example.com" })).toBe(false);
    expect(microsoftEmailVerified({ email: "ada@example.com", xms_edov: false })).toBe(false);
    expect(microsoftEmailVerified({ email: "ada@example.com", verified_primary_email: ["autre@example.com"] })).toBe(false);
  });
});

describe("refusesSignUp", () => {
  it("refuses an account from a provider that does not vouch for the address", () => {
    expect(refusesSignUp({ emailVerified: false }, "/callback/:id")).toBe(true);
    expect(refusesSignUp({ emailVerified: false }, "/callback/:id/oauth-proxy")).toBe(true);
  });

  it("lets the other accounts be created", () => {
    expect(refusesSignUp({ emailVerified: true }, "/callback/:id")).toBe(false);
    expect(refusesSignUp({ emailVerified: true }, "/callback/:id/oauth-proxy")).toBe(false);
    expect(refusesSignUp({ emailVerified: false }, "/sign-up/email")).toBe(false);
  });
});
