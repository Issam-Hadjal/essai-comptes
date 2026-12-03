import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SignInForm } from "./sign-in-form";

let search = "";
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(search) }));
vi.mock("@/lib/auth-client", () => ({ authClient: { signIn: { email: vi.fn(), social: vi.fn() } } }));

describe("SignInForm", () => {
  it("explains why a sign-in by Google or Microsoft failed", () => {
    search = "next=%2Faccount&error=account_not_linked";
    render(<SignInForm providers={["google"]} />);
    expect(screen.getByRole("alert").textContent).toContain("Un compte existe déjà avec cette adresse");
    expect(screen.getByRole("button", { name: "Continuer avec Google" })).toBeTruthy();
  });

  it("shows no message without an error", () => {
    search = "next=%2Faccount";
    render(<SignInForm providers={[]} />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText("Mot de passe")).toBeTruthy();
  });
});
