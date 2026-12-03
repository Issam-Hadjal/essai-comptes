"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ErrorMessage, SuccessMessage } from "@/components/auth-form";
import { errorMessage } from "@/lib/auth-ui";

export function VerificationResult() {
  const error = useSearchParams().get("error");
  if (error) {
    return (
      <>
        <ErrorMessage>{errorMessage({ code: error })}</ErrorMessage>
        <p className="mt-4">
          Connectez-vous : un nouveau lien vous sera envoyé.{" "}
          <Link href="/sign-in" className="underline">
            Se connecter
          </Link>
        </p>
      </>
    );
  }
  return (
    <SuccessMessage>
      <p>Votre adresse est confirmée : votre compte est actif.</p>
      <p className="mt-4">
        <Link href="/account" className="underline">
          Accéder à votre compte
        </Link>
      </p>
    </SuccessMessage>
  );
}
