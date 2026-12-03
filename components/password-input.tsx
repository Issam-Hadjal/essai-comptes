"use client";

import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { fieldClass } from "./auth-form";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & { id: string };

// A password input with a button that shows what is typed, then hides it again. Sending
// the form hides it too: the browser never keeps a password as plain text.
export function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const hide = () => setVisible(false);
    form.addEventListener("submit", hide);
    return () => form.removeEventListener("submit", hide);
  }, []);

  return (
    <div className="relative mt-1">
      <input ref={input} {...props} type={visible ? "text" : "password"} className={`${fieldClass} pr-12`} />
      <button
        type="button"
        onClick={() => setVisible((shown) => !shown)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-zinc-700 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-300 dark:hover:text-white dark:focus-visible:outline-zinc-100"
      >
        <EyeIcon crossed={visible} />
      </button>
    </div>
  );
}

// An eye, crossed out while the password shows: the button then hides it.
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}
