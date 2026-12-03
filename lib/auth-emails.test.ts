import { describe, expect, it } from "vitest";
import { escapeHtml, resetPasswordEmail, verificationEmail } from "./auth-emails";

const url = "https://essai.example/api/auth/verify-email?token=abc&callbackURL=%2Femail-verified";

describe("the emails of the accounts", () => {
  it("ask to verify the address, with the link, in French", () => {
    const email = verificationEmail({ to: "ada@example.com", name: "Ada", url });
    expect(email.to).toBe("ada@example.com");
    expect(email.subject).toBe("Confirmez votre adresse e-mail — Essai Comptes");
    expect(email.text).toContain("Bonjour Ada,");
    expect(email.text).toContain(url);
    expect(email.text).toContain("valable une heure");
    expect(email.html).toContain(`href="${escapeHtml(url)}"`);
  });

  it("give the link to choose a new password", () => {
    const email = resetPasswordEmail({ to: "ada@example.com", name: "Ada", url });
    expect(email.subject).toBe("Réinitialisez votre mot de passe — Essai Comptes");
    expect(email.text).toContain("votre mot de passe reste le même");
    expect(email.text).toContain(url);
  });

  it("escape what the member typed in the HTML", () => {
    const email = verificationEmail({ to: "x@example.com", name: '<img src=x onerror="alert(1)">', url });
    expect(email.html).not.toContain("<img");
    expect(email.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });
});
