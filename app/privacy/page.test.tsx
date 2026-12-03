import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./page";

describe("PrivacyPage", () => {
  it("says who answers for the data, and how to reach them", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Confidentialité");
    const contacts = screen.getAllByRole("link", { name: /@/ });
    expect(contacts.length).toBeGreaterThan(0);
    for (const link of contacts) expect(link.getAttribute("href")).toMatch(/^mailto:/);
  });

  it("names what the accounts keep and the cookies", () => {
    render(<PrivacyPage />);
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      "Qui en est responsable",
      "Ce que nous gardons",
      "Pourquoi",
      "Qui les traite pour nous",
      "Combien de temps",
      "Cookies",
      "Vos droits",
    ]);
  });
});
