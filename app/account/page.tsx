import type { Metadata } from "next";
import { Suspense } from "react";
import { buttonClass } from "@/components/auth-form";
import { currentUser } from "@/lib/current-user";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Votre compte — Essai Comptes" };

// Reserved to signed-in members: proxy.ts sends visitors without a session cookie to
// the sign-in page, and AccountDetails checks the session itself.
export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Votre compte</h1>
      <Suspense fallback={<p className="mt-6">Chargement de votre compte…</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}

async function AccountDetails() {
  const user = await currentUser("/account");
  return (
    <>
      <p className="mt-6">Bonjour {user.name}.</p>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        Adresse du compte : <strong>{user.email}</strong>
      </p>
      <form action={signOut}>
        <button type="submit" className={buttonClass}>
          Se déconnecter
        </button>
      </form>
    </>
  );
}
