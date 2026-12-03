import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { linkInEmail } from "./mail";

// The accounts in a real browser, emails included: each test signs up an address of
// its own, so the tests run in parallel on the same database. Messages are looked for in
// <main>: Next.js keeps its own role="alert" outside it, to announce navigations.
const PASSWORD = "un mot de passe assez long";

function newAddress() {
  return `membre-${crypto.randomUUID()}@example.com`;
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.help}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

async function signUp(page: Page, email: string) {
  await page.goto("/sign-up");
  await page.getByLabel("Votre nom").fill("Ada");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("C’est presque fini");
}

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("signs up, verifies the address through the email, sees the account, signs out", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await page.goto(await linkInEmail(email, "Confirmez votre adresse"));
  await expect(page).toHaveURL("/email-verified");
  await expect(page.getByRole("main").getByRole("status")).toContainText("Votre adresse est confirmée");
  await page.getByRole("link", { name: "Accéder à votre compte" }).click();
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(email)).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/account");
  await expect(page).toHaveURL("/sign-in?next=%2Faccount");
});

test("a sign-in before the verification sends a new link, which leads to the account", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await page.goto("/sign-in");
  await signIn(page, email);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("pas encore confirmée");
  await page.goto(await linkInEmail(email, "Confirmez votre adresse", 2));
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(email)).toBeVisible();
});

test("the reserved page leads to the sign-in page, then back", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await page.goto(await linkInEmail(email, "Confirmez votre adresse"));
  await page.context().clearCookies();
  await page.goto("/account");
  await expect(page).toHaveURL("/sign-in?next=%2Faccount");
  await expectAccessible(page);
  await signIn(page, email);
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(email)).toBeVisible();
});

test("refuses a wrong password", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await page.goto(await linkInEmail(email, "Confirmez votre adresse"));
  await page.context().clearCookies();
  await page.goto("/sign-in");
  await signIn(page, email, "pas le bon mot de passe");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Adresse e-mail ou mot de passe incorrect.");
});

test("a forgotten password is changed through the email", async ({ page }) => {
  const email = newAddress();
  await signUp(page, email);
  await page.goto(await linkInEmail(email, "Confirmez votre adresse"));
  await page.context().clearCookies();
  await page.goto("/forgot-password");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("un lien vient d’y être envoyé");
  await page.goto(await linkInEmail(email, "Réinitialisez votre mot de passe"));
  await expect(page).toHaveURL(/\/reset-password\?token=/);
  await expectAccessible(page);
  await page.getByLabel("Nouveau mot de passe").fill("un tout nouveau mot de passe");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("Votre mot de passe est changé");
  await page.getByRole("link", { name: "Se connecter" }).click();
  await signIn(page, email, "un tout nouveau mot de passe");
  await expect(page).toHaveURL("/account");
});

test("a wrong or used link says so, and offers a new one", async ({ page }) => {
  await page.goto("/reset-password?error=INVALID_TOKEN");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("plus valable");
  await expect(page.getByRole("link", { name: "Demander un nouveau lien" })).toBeVisible();
  await page.goto("/email-verified?error=TOKEN_EXPIRED");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("expiré");
});
