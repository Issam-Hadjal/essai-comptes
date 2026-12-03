import { describe, expect, it } from "vitest";
import { errorMessage, safeNext, signInPath } from "./auth-ui";

describe("safeNext", () => {
  it("keeps a path of this site", () => {
    expect(safeNext("/account")).toBe("/account");
    expect(safeNext("/notes?page=2")).toBe("/notes?page=2");
  });

  it("falls back to the account page for anything else", () => {
    for (const next of [null, undefined, "", "account", "https://evil.example", "//evil.example", "/\\evil.example"]) {
      expect(safeNext(next)).toBe("/account");
    }
  });
});

describe("signInPath", () => {
  it("leads to the sign-in page, then back", () => {
    expect(signInPath("/account")).toBe("/sign-in?next=%2Faccount");
    expect(signInPath("//evil.example")).toBe("/sign-in?next=%2Faccount");
  });
});

describe("errorMessage", () => {
  it("speaks French for the errors a member can meet", () => {
    expect(errorMessage({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBe(
      "Adresse e-mail ou mot de passe incorrect.",
    );
    expect(errorMessage({ code: "EMAIL_NOT_VERIFIED", status: 403 })).toContain("renvoyer le lien");
    expect(errorMessage({ code: "INVALID_TOKEN" })).toContain("plus valable");
  });

  it("says to wait when there were too many attempts", () => {
    expect(errorMessage({ status: 429 })).toContain("Trop de tentatives");
  });

  it("has a general message for the rest", () => {
    expect(errorMessage({ code: "SOMETHING_NEW" })).toBe("Une erreur est survenue. Réessayez dans un instant.");
    expect(errorMessage(null)).toBe("Une erreur est survenue. Réessayez dans un instant.");
  });
});
