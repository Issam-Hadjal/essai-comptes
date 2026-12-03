import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Essai Comptes",
  description: "Un espace membre par email, puis par Google et Microsoft, pour essayer les comptes Better Auth.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <footer className="mt-auto border-t border-zinc-200 px-4 py-6 text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
          <div className="mx-auto w-full max-w-3xl">
            <Link href="/privacy" className="underline">
              Confidentialité
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
