import type { Email } from "./email";

// The emails of the accounts, in French, addressed to the member with "vous". Each one
// has a text version and an HTML version; what comes from the member (the name) and
// the link are escaped in the HTML.

export const APP_NAME = "Essai Comptes";

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type Message = { to: string; name: string; url: string };

function compose(subject: string, greeting: string, lines: string[], action: string, url: string, to: string): Email {
  const text = [greeting, "", ...lines, "", url, ""].join("\n");
  const paragraphs = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("\n");
  const html = [
    `<p>${escapeHtml(greeting)}</p>`,
    paragraphs,
    `<p><a href="${escapeHtml(url)}">${escapeHtml(action)}</a></p>`,
    `<p>Si le lien ne s’ouvre pas, copiez cette adresse dans votre navigateur :<br>${escapeHtml(url)}</p>`,
  ].join("\n");
  return { to, subject, text, html };
}

export function verificationEmail({ to, name, url }: Message): Email {
  return compose(
    `Confirmez votre adresse e-mail — ${APP_NAME}`,
    `Bonjour ${name},`,
    [
      `Pour activer votre compte ${APP_NAME}, confirmez votre adresse e-mail en ouvrant ce lien. Il est valable une heure.`,
      "Si vous n’êtes pas à l’origine de cette inscription, ignorez ce message : aucun compte ne sera activé.",
    ],
    "Confirmer mon adresse",
    url,
    to,
  );
}

export function resetPasswordEmail({ to, name, url }: Message): Email {
  return compose(
    `Réinitialisez votre mot de passe — ${APP_NAME}`,
    `Bonjour ${name},`,
    [
      `Vous avez demandé à changer le mot de passe de votre compte ${APP_NAME}. Ouvrez ce lien pour en choisir un nouveau. Il est valable une heure.`,
      "Si vous n’avez rien demandé, ignorez ce message : votre mot de passe reste le même.",
    ],
    "Choisir un nouveau mot de passe",
    url,
    to,
  );
}
