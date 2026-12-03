"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorMessage, Field, SuccessMessage, buttonClass, inputClass } from "@/components/auth-form";
import { PasswordInput } from "@/components/password-input";
import { SocialSignIn } from "@/components/social-sign-in";
import { authClient } from "@/lib/auth-client";
import { errorMessage, oauthErrorMessage, safeNext, type Provider } from "@/lib/auth-ui";

type State = { kind: "idle" } | { kind: "pending" } | { kind: "error"; message: string } | { kind: "signed-in" };

export function SignInForm({ providers }: { providers: Provider[] }) {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  // A sign-in by Google or Microsoft that failed comes back here with ?error=….
  const oauthError = oauthErrorMessage(params.get("error"));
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
    <>
      {oauthError && state.kind === "idle" ? <ErrorMessage>{oauthError}</ErrorMessage> : null}
      <SocialSignIn providers={providers} next={next} />
      <form onSubmit={submit} className="mt-6">
        <Field id="email" label="Adresse e-mail">
          <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
        </Field>
        <Field id="password" label="Mot de passe">
          <PasswordInput id="password" name="password" autoComplete="current-password" required />
        </Field>
        {state.kind === "error" ? <ErrorMessage>{state.message}</ErrorMessage> : null}
        <button type="submit" className={buttonClass} disabled={state.kind === "pending"}>
          {state.kind === "pending" ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </>
  );
}
