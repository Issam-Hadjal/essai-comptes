import type { ReactNode } from "react";

// The pieces the account forms share: a labelled field and the two messages.

// An input without its top margin: the password input sits in a box of its own.
export const fieldClass =
  "block w-full rounded-md border border-zinc-400 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100";

export const inputClass = `mt-1 ${fieldClass}`;

export const buttonClass =
  "mt-6 rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

// « Continuer avec Google » and its kind: the same width as the form, outlined.
export const secondaryButtonClass =
  "w-full rounded-md border border-zinc-400 bg-white px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-4 text-red-700 dark:text-red-400">
      {children}
    </p>
  );
}

export function SuccessMessage({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="mt-4 text-zinc-900 dark:text-zinc-100">
      {children}
    </div>
  );
}
