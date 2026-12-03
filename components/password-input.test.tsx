import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordInput } from "./password-input";

function renderForm() {
  render(
    <form onSubmit={(event) => event.preventDefault()}>
      <label htmlFor="password">Mot de passe</label>
      <PasswordInput id="password" name="password" />
      <button type="submit">Envoyer</button>
    </form>,
  );
  return screen.getByLabelText("Mot de passe") as HTMLInputElement;
}

describe("PasswordInput", () => {
  it("hides the password, and shows it at the press of its button", () => {
    const input = renderForm();
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Afficher le mot de passe" }));
    expect(input.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: "Masquer le mot de passe" }));
    expect(input.type).toBe("password");
  });

  it("hides it again when the form is sent", () => {
    const input = renderForm();
    fireEvent.change(input, { target: { value: "un mot de passe assez long" } });
    fireEvent.click(screen.getByRole("button", { name: "Afficher le mot de passe" }));
    fireEvent.submit(input.closest("form") as HTMLFormElement);
    expect(input.type).toBe("password");
    expect(input.value).toBe("un mot de passe assez long");
  });
});
