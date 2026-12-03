import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Se connecter — Essai Comptes" };

export default function SignInPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Se connecter</h1>
      {/* The form reads the address of the page (where to go next): it renders in the browser. */}
      <Suspense fallback={<p className="mt-6">Chargement du formulaire…</p>}>
        <SignInForm />
      </Suspense>
      <p className="mt-8 text-zinc-700 dark:text-zinc-300">
        <Link href="/forgot-password" className="underline">
          Mot de passe oublié ?
        </Link>
      </p>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        Pas encore de compte ?{" "}
        <Link href="/sign-up" className="underline">
          Créer un compte
        </Link>
      </p>
    </main>
  );
}
