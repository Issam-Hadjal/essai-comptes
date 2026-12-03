import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PASSWORDS_DIFFER } from "@/lib/auth-ui";
import { ResetPasswordForm } from "./reset-password-form";

const resetPassword = vi.fn();
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("token=un-jeton") }));
vi.mock("@/lib/auth-client", () => ({
  authClient: { resetPassword: (...args: unknown[]) => resetPassword(...args) },
}));

describe("ResetPasswordForm", () => {
  it("refuses two different passwords, before sending anything", () => {
    render(<ResetPasswordForm />);
    fireEvent.change(screen.getByLabelText("Nouveau mot de passe"), { target: { value: "un tout nouveau mot de passe" } });
    fireEvent.change(screen.getByLabelText("Confirmez le mot de passe"), { target: { value: "un autre mot de passe" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer le mot de passe" }));
    expect(screen.getByRole("alert").textContent).toBe(PASSWORDS_DIFFER);
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
