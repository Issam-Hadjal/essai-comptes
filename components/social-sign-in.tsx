"use client";

import { useState } from "react";
import { ErrorMessage, secondaryButtonClass } from "./auth-form";
import { authClient } from "@/lib/auth-client";
import { OAUTH_FAILED, PROVIDERS, type Provider } from "@/lib/auth-ui";

// « Continuer avec Google » and « Continuer avec Microsoft », for the providers whose
// keys this environment has (lib/auth-providers.ts). Better Auth sends the visitor to the
// provider, then back to `next`; a failure comes back to the sign-in page with ?error=…
// The addresses are absolute: on a preview, the provider's answer first goes through
// production (OAuth Proxy, lib/auth.ts), which sends it back here.
export function SocialSignIn({ providers, next }: { providers: Provider[]; next: string }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [failed, setFailed] = useState(false);

  if (providers.length === 0) return null;

  async function continueWith(provider: Provider) {
    setPending(provider);
    setFailed(false);
    const here = window.location.origin;
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: `${here}${next}`,
      newUserCallbackURL: `${here}${next}`,
      errorCallbackURL: `${here}/sign-in?next=${encodeURIComponent(next)}`,
    });
    if (error) {
      setPending(null);
      setFailed(true);
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3">
        {providers.map((provider) => (
          <button
            key={provider}
            type="button"
            className={secondaryButtonClass}
            disabled={pending !== null}
            onClick={() => continueWith(provider)}
          >
            {pending === provider ? "Redirection…" : `Continuer avec ${PROVIDERS[provider]}`}
          </button>
        ))}
      </div>
      {failed ? <ErrorMessage>{OAUTH_FAILED}</ErrorMessage> : null}
      <p className="mt-6 text-center text-zinc-700 dark:text-zinc-300">ou avec votre adresse e-mail</p>
    </div>
  );
}
