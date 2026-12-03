"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorMessage, Field, SuccessMessage, buttonClass, inputClass } from "@/components/auth-form";
import { authClient } from "@/lib/auth-client";
import { errorMessage, safeNext } from "@/lib/auth-ui";

type State = { kind: "idle" } | { kind: "pending" } | { kind: "error"; message: string } | { kind: "signed-in" };

export function SignInForm() {
  const next = safeNext(useSearchParams().get("next"));
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setState({ kind: "pending" });
    // callbackURL: where the browser goes once signed in (the client of Better Auth
    // navigates there itself), and where the link of the email leads when the address
    // still has to be verified.
    const { data, error } = await authClient.signIn.email({ email, password, callbackURL: next });
    if (error) {
      setState({ kind: "error", message: errorMessage(error) });
      return;
    }
    setState({ kind: "signed-in" });
    if (!data?.redirect) window.location.assign(next);
  }

  if (state.kind === "signed-in") {
    return (
      <SuccessMessage>
        <p>Vous êtes connecté. Redirection…</p>
      </SuccessMessage>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <Field id="email" label="Adresse e-mail">
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field id="password" label="Mot de passe">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      {state.kind === "error" ? <ErrorMessage>{state.message}</ErrorMessage> : null}
      <button type="submit" className={buttonClass} disabled={state.kind === "pending"}>
        {state.kind === "pending" ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
