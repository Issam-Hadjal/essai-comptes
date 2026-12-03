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
