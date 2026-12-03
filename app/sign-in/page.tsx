import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { providersFromEnv } from "@/lib/auth-providers";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Se connecter — Essai Comptes" };

// Google and Microsoft are offered when the request comes, from the keys Vercel holds.
async function SignInSection() {
  await connection();
  return <SignInForm providers={providersFromEnv()} />;
}

export default function SignInPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Se connecter</h1>
      {/* The form reads the address of the page (where to go next): it renders on request. */}
      <Suspense fallback={<p className="mt-6">Chargement du formulaire…</p>}>
        <SignInSection />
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
