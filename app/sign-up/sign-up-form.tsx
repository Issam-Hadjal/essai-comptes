"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage, Field, SuccessMessage, buttonClass, inputClass } from "@/components/auth-form";
import { PasswordInput } from "@/components/password-input";
import { SocialSignIn } from "@/components/social-sign-in";
import { authClient } from "@/lib/auth-client";
import { PASSWORDS_DIFFER, PASSWORD_MIN_LENGTH, errorMessage, type Provider } from "@/lib/auth-ui";

type State = { kind: "idle" } | { kind: "pending" } | { kind: "error"; message: string } | { kind: "sent"; email: string };

export function SignUpForm({ providers }: { providers: Provider[] }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    // The two passwords are compared here, before anything is sent.
    if (password !== String(form.get("passwordConfirmation") ?? "")) {
      setState({ kind: "error", message: PASSWORDS_DIFFER });
      return;
    }
    setState({ kind: "pending" });
    // The link of the email leads to /email-verified, which says whether it worked.
    const { error } = await authClient.signUp.email({ name, email, password, callbackURL: "/email-verified" });
    setState(error ? { kind: "error", message: errorMessage(error) } : { kind: "sent", email });
  }

  if (state.kind === "sent") {
    return (
      <SuccessMessage>
        <p>
          C’est presque fini : pour activer votre compte, ouvrez le lien que nous venons d’envoyer à{" "}
          <strong>{state.email}</strong>. Il est valable une heure.
        </p>
      </SuccessMessage>
    );
  }

  return (
    <>
      <SocialSignIn providers={providers} next="/account" />
      <form onSubmit={submit} className="mt-6">
        <Field id="name" label="Votre nom">
          <input id="name" name="name" type="text" autoComplete="name" required className={inputClass} />
        </Field>
        <Field id="email" label="Adresse e-mail">
          <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
        </Field>
        <Field id="password" label="Mot de passe" hint={`${PASSWORD_MIN_LENGTH} caractères au moins.`}>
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
          {state.kind === "pending" ? "Création du compte…" : "Créer mon compte"}
        </button>
      </form>
    </>
  );
}
