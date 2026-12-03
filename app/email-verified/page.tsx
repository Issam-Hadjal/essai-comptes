import type { Metadata } from "next";
import { Suspense } from "react";
import { VerificationResult } from "./verification-result";

export const metadata: Metadata = { title: "Adresse e-mail — Essai Comptes" };

// The link of the verification email leads here, through /api/auth/verify-email: with
// ?error=… when it failed, without when the address is verified and the member signed in.
export default function EmailVerifiedPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Votre adresse e-mail</h1>
      <Suspense fallback={<p className="mt-6">Chargement…</p>}>
        <VerificationResult />
      </Suspense>
    </main>
  );
}
