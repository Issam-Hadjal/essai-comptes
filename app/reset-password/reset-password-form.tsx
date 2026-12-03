"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorMessage, Field, SuccessMessage, buttonClass } from "@/components/auth-form";
import { PasswordInput } from "@/components/password-input";
import { authClient } from "@/lib/auth-client";
import { PASSWORDS_DIFFER, PASSWORD_MIN_LENGTH, errorMessage } from "@/lib/auth-ui";

type State = { kind: "idle" } | { kind: "pending" } | { kind: "error"; message: string } | { kind: "done" };

function NewLink({ children }: { children: string }) {
  return (
    <p className="mt-4">
      <Link href="/forgot-password" className="underline">
        {children}
      </Link>
    </p>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<State>({ kind: "idle" });

  if (params.get("error") || !token) {
    return (
      <>
        <ErrorMessage>{errorMessage({ code: params.get("error") ?? "INVALID_TOKEN" })}</ErrorMessage>
        <NewLink>Demander un nouveau lien</NewLink>
      </>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password") ?? "");
    // The two passwords are compared here, before anything is sent.
    if (newPassword !== String(form.get("passwordConfirmation") ?? "")) {
      setState({ kind: "error", message: PASSWORDS_DIFFER });
      return;
    }
    setState({ kind: "pending" });
    const { error } = await authClient.resetPassword({ newPassword, token: token ?? "" });
    setState(error ? { kind: "error", message: errorMessage(error) } : { kind: "done" });
  }

  if (state.kind === "done") {
    return (
      <SuccessMessage>
        <p>Votre mot de passe est changé, et vos autres appareils sont déconnectés.</p>
        <p className="mt-4">
          <Link href="/sign-in" className="underline">
            Se connecter
          </Link>
        </p>
      </SuccessMessage>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <Field id="password" label="Nouveau mot de passe" hint={`${PASSWORD_MIN_LENGTH} caractères au moins.`}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={128}
          aria-describedby="password-hint"
        />
      </Field>
      <Field id="password-confirmation" label="Confirmez le mot de passe">
        <PasswordInput
          id="password-confirmation"
          name="passwordConfirmation"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={128}
        />
      </Field>
      {state.kind === "error" ? <ErrorMessage>{state.message}</ErrorMessage> : null}
      <button type="submit" className={buttonClass} disabled={state.kind === "pending"}>
        {state.kind === "pending" ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>
    </form>
  );
}
