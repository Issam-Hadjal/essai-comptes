import type { Metadata } from "next";

export const metadata: Metadata = { title: "Confidentialité — Essai Comptes" };

// Who answers for the members' data, and how to reach them: the owner of the project.
// Google asks for this page before it lets the application sign in the public, and the
// GDPR asks for it as soon as the site keeps personal data.
const OWNER = "YAZEM";
const CONTACT = "contact@yazem.fr";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Confidentialité</h1>
      <p className="mt-4">
        Cette page dit quelles données Essai Comptes garde sur vous, pourquoi, et comment exercer vos
        droits.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Qui en est responsable</h2>
      <p className="mt-2">
        {OWNER}, que vous pouvez joindre à{" "}
        <a href={`mailto:${CONTACT}`} className="underline">
          {CONTACT}
        </a>
        .
      </p>

      <h2 className="mt-8 text-xl font-semibold">Ce que nous gardons</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>Votre nom et votre adresse e-mail.</li>
        <li>Votre mot de passe, sous une forme hachée qui ne permet pas de le retrouver.</li>
        <li>Pour chaque connexion : l’adresse IP et le navigateur utilisés.</li>
        <li>
          Si vous vous connectez par Google ou Microsoft : l’identifiant de votre compte chez eux, et les
          jetons qu’ils nous remettent.
        </li>
        <li>Un compteur de tentatives par adresse IP, qui bloque les essais répétés de mot de passe.</li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold">Pourquoi</h2>
      <p className="mt-2">
        Uniquement pour faire fonctionner votre compte et le protéger. Rien n’est vendu, ni utilisé pour
        de la publicité.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Qui les traite pour nous</h2>
      <p className="mt-2">
        Vercel héberge le site et Neon la base de données, tous deux à Francfort ; Resend envoie les
        e-mails ; Google et Microsoft n’interviennent que si vous vous connectez par eux. Ces cinq
        sociétés sont américaines.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Combien de temps</h2>
      <p className="mt-2">
        Tant que votre compte existe. Une connexion reste ouverte sept jours, prolongés quand vous
        revenez ; les liens envoyés par e-mail expirent au bout d’une heure.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Cookies</h2>
      <p className="mt-2">
        Les seuls cookies sont ceux de la connexion : ils sont indispensables, et ne servent qu’à vous
        garder connecté. Aucun traceur publicitaire, aucune mesure d’audience.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Vos droits</h2>
      <p className="mt-2">
        Vous pouvez demander l’accès à vos données, leur correction ou leur suppression, en écrivant à{" "}
        <a href={`mailto:${CONTACT}`} className="underline">
          {CONTACT}
        </a>
        . Vous pouvez aussi adresser une réclamation à la{" "}
        <a href="https://www.cnil.fr" className="underline">
          CNIL
        </a>
        .
      </p>

      <p className="mt-8 text-sm text-zinc-700 dark:text-zinc-300">Dernière mise à jour : 3 décembre 2026.</p>
    </main>
  );
}
