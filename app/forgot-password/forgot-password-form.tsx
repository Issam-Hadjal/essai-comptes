"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage, Field, SuccessMessage, buttonClass, inputClass } from "@/components/auth-form";
import { authClient } from "@/lib/auth-client";
import { errorMessage } from "@/lib/auth-ui";

type State = { kind: "idle" } | { kind: "pending" } | { kind: "error"; message: string } | { kind: "sent"; email: string };

export function ForgotPasswordForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setState({ kind: "pending" });
    // The answer is the same whether the account exists or not.
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setState(error ? { kind: "error", message: errorMessage(error) } : { kind: "sent", email });
  }

  if (state.kind === "sent") {
    return (
      <SuccessMessage>
        <p>
          Si un compte existe pour <strong>{state.email}</strong>, un lien vient d’y être envoyé. Il est
          valable une heure.
        </p>
      </SuccessMessage>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <Field id="email" label="Adresse e-mail">
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      {state.kind === "error" ? <ErrorMessage>{state.message}</ErrorMessage> : null}
      <button type="submit" className={buttonClass} disabled={state.kind === "pending"}>
        {state.kind === "pending" ? "Envoi…" : "Envoyer le lien"}
      </button>
    </form>
  );
}
