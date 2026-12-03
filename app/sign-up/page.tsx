import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Créer un compte — Essai Comptes" };

export default function SignUpPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Créer un compte</h1>
      <SignUpForm />
      <p className="mt-8 text-zinc-700 dark:text-zinc-300">
        Déjà un compte ?{" "}
        <Link href="/sign-in" className="underline">
          Se connecter
        </Link>
      </p>
    </main>
  );
}
