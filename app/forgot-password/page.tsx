import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié — Essai Comptes" };

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Mot de passe oublié</h1>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        Indiquez l’adresse de votre compte : nous y enverrons un lien pour choisir un nouveau mot de passe.
      </p>
      <ForgotPasswordForm />
      <p className="mt-8 text-zinc-700 dark:text-zinc-300">
        <Link href="/sign-in" className="underline">
          Retour à la connexion
        </Link>
      </p>
    </main>
  );
}
