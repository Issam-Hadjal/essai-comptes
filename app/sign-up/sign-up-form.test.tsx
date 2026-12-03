import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PASSWORDS_DIFFER } from "@/lib/auth-ui";
import { SignUpForm } from "./sign-up-form";

const signUpEmail = vi.fn();
vi.mock("@/lib/auth-client", () => ({
  authClient: { signUp: { email: (...args: unknown[]) => signUpEmail(...args) }, signIn: { social: vi.fn() } },
}));

function fill(password: string, confirmation: string) {
  fireEvent.change(screen.getByLabelText("Votre nom"), { target: { value: "Ada" } });
  fireEvent.change(screen.getByLabelText("Adresse e-mail"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Mot de passe"), { target: { value: password } });
  fireEvent.change(screen.getByLabelText("Confirmez le mot de passe"), { target: { value: confirmation } });
  fireEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));
}

describe("SignUpForm", () => {
  beforeEach(() => signUpEmail.mockReset().mockResolvedValue({ data: {}, error: null }));

  it("refuses two different passwords, before sending anything", () => {
    render(<SignUpForm providers={[]} />);
    fill("un mot de passe assez long", "un autre mot de passe");
    expect(screen.getByRole("alert").textContent).toBe(PASSWORDS_DIFFER);
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it("sends the sign-up when the two passwords match", async () => {
    render(<SignUpForm providers={[]} />);
    fill("un mot de passe assez long", "un mot de passe assez long");
    expect(await screen.findByRole("status")).toBeTruthy();
    expect(signUpEmail).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@example.com",
      password: "un mot de passe assez long",
      callbackURL: "/email-verified",
    });
  });

  it("offers only the providers it is given", () => {
    const { unmount } = render(<SignUpForm providers={["google", "microsoft"]} />);
    expect(screen.getByRole("button", { name: "Continuer avec Google" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continuer avec Microsoft" })).toBeTruthy();
    unmount();
    render(<SignUpForm providers={[]} />);
    expect(screen.queryByRole("button", { name: /Continuer avec/ })).toBeNull();
  });
});
