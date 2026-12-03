import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Essai Comptes</h1>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        Un espace membre par email, puis par Google et Microsoft, pour essayer les comptes Better Auth.
      </p>
      <nav aria-label="Compte" className="mt-6">
        <ul className="flex flex-wrap gap-4">
          <li>
            <Link href="/sign-up" className="underline">
              Créer un compte
            </Link>
          </li>
          <li>
            <Link href="/sign-in" className="underline">
              Se connecter
            </Link>
          </li>
          <li>
            <Link href="/account" className="underline">
              Votre compte
            </Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
