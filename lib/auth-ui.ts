// What the account pages say and where they lead: pure functions, tested next to them.
// The browser imports this file: nothing here reaches the server or its secrets.

// The shortest password accepted (lib/auth.ts) and announced by the forms.
export const PASSWORD_MIN_LENGTH = 12;

// Where to go after signing in: a path of this site only. Anything else (another
// site, "//host", a backslash) falls back to the account page.
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}

export function signInPath(back: string): string {
  return `/sign-in?next=${encodeURIComponent(safeNext(back))}`;
}

// An error of Better Auth, as the client returns it.
export type AuthError = { code?: string; status?: number; message?: string } | null | undefined;

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Adresse e-mail ou mot de passe incorrect.",
  EMAIL_NOT_VERIFIED:
    "Votre adresse n’est pas encore confirmée. Nous venons de vous renvoyer le lien : ouvrez-le, puis connectez-vous.",
  INVALID_EMAIL: "Cette adresse e-mail n’est pas valable.",
  PASSWORD_TOO_SHORT: "Ce mot de passe est trop court.",
  PASSWORD_TOO_LONG: "Ce mot de passe est trop long : 128 caractères au plus.",
  INVALID_TOKEN: "Ce lien n’est plus valable. Demandez-en un nouveau.",
  TOKEN_EXPIRED: "Ce lien a expiré. Demandez-en un nouveau.",
};

export function errorMessage(error: AuthError): string {
  if (error?.status === 429) return "Trop de tentatives. Patientez une minute, puis réessayez.";
  if (error?.code && MESSAGES[error.code]) return MESSAGES[error.code];
  return "Une erreur est survenue. Réessayez dans un instant.";
}

// The sign-in providers the account pages can offer, with the name they show.
export const PROVIDERS = { google: "Google", microsoft: "Microsoft" } as const;
export type Provider = keyof typeof PROVIDERS;

export const PASSWORDS_DIFFER = "Les deux mots de passe ne correspondent pas.";

export const OAUTH_FAILED = "La connexion n’a pas abouti. Réessayez dans un instant.";

// A sign-in by Google or Microsoft that failed comes back to the sign-in page with
// ?error=<code>, a code of Better Auth.
const OAUTH_MESSAGES: Record<string, string> = {
  account_not_linked:
    "Un compte existe déjà avec cette adresse. Connectez-vous avec votre mot de passe ; si vous n’avez pas encore confirmé votre adresse, faites-le d’abord.",
  unable_to_create_user:
    "Ce service ne garantit pas votre adresse e-mail : créez plutôt votre compte avec votre adresse et un mot de passe.",
  email_not_found:
    "Ce service ne nous a pas transmis votre adresse e-mail : créez plutôt votre compte avec votre adresse et un mot de passe.",
  access_denied: "La connexion a été annulée.",
};

export function oauthErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return OAUTH_MESSAGES[code] ?? OAUTH_FAILED;
}
