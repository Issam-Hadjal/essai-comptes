import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Nouveau mot de passe — Essai Comptes" };

// The link of the email leads here, through /api/auth/reset-password, with ?token=…
// when it is valid, or ?error=INVALID_TOKEN.
export default function ResetPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Nouveau mot de passe</h1>
      <Suspense fallback={<p className="mt-6">Chargement du formulaire…</p>}>
        <ResetPasswordForm />
      </Suspense>
      <p className="mt-8 text-zinc-700 dark:text-zinc-300">
        <Link href="/sign-in" className="underline">
          Retour à la connexion
        </Link>
      </p>
    </main>
  );
}
