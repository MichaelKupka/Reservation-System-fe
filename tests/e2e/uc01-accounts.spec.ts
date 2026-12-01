import { expect, test } from "@playwright/test";
import { DEMO, login, uniqueEmail } from "./support";

/**
 * E2E acceptance — area 01 Účty a prístup (docs/use-case/01-ucty-a-pristup).
 * Mirrors the forms prihlasenie.png, vytvorenie uctu.png, zmena_hesla.png.
 */

// UC-01-02 Prihlásiť sa
test("UC-01-02: demo customer signs in through the login form", async ({
  page,
}) => {
  await login(page, DEMO.customer.email, DEMO.customer.password);
  await page.goto("/ucet");
  // The account page (and its password section) only render for an authenticated session.
  await expect(
    page.getByRole("heading", { name: "Zmena hesla" }),
  ).toBeVisible();
  await expect(
    page.locator("#main").getByText(DEMO.customer.email),
  ).toBeVisible();
});

// UC-01-02 (alt) wrong credentials surface an error and keep the user on the form
test("UC-01-02 (alt): wrong password shows an error", async ({ page }) => {
  await page.goto("/prihlasenie");
  await page.getByLabel("E-mail").fill(DEMO.customer.email);
  await page.getByLabel("Heslo", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Prihlásiť sa" }).click();
  await expect(page.getByText(/nie je správne/i)).toBeVisible();
  await expect(page).toHaveURL(/\/prihlasenie/);
});

// UC-01-01 Registrovať zákaznícky účet
test("UC-01-01: a visitor registers a new account", async ({ page }) => {
  await page.goto("/prihlasenie");
  await page.getByRole("button", { name: "Zaregistrujte sa" }).click();
  await page.getByLabel("Vaše meno").fill("E2E Nový Zákazník");
  await page.getByLabel("E-mail").fill(uniqueEmail());
  await page.getByLabel("Heslo", { exact: true }).fill("AcceptancePass!2026");
  await page.getByRole("button", { name: "Vytvoriť účet" }).click();
  // Registration logs the account in and redirects away from the auth page.
  await expect(page).not.toHaveURL(/\/prihlasenie/);
});

// UC-01-06 Zmeniť heslo (on a throwaway account so demo accounts stay intact)
test("UC-01-06: a customer changes their password and is signed out", async ({
  page,
}) => {
  const email = uniqueEmail("pwchange");
  await page.goto("/prihlasenie");
  await page.getByRole("button", { name: "Zaregistrujte sa" }).click();
  await page.getByLabel("Vaše meno").fill("E2E Zmena Hesla");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Heslo", { exact: true }).fill("AcceptancePass!2026");
  await page.getByRole("button", { name: "Vytvoriť účet" }).click();
  await expect(page).not.toHaveURL(/\/prihlasenie/);

  await page.goto("/ucet");
  await page.getByLabel("Aktuálne heslo").fill("AcceptancePass!2026");
  await page
    .getByLabel("Nové heslo", { exact: true })
    .fill("ReplacementPass!2026");
  await page.getByLabel("Zopakujte nové heslo").fill("ReplacementPass!2026");
  await page.getByRole("button", { name: "Uložiť nové heslo" }).click();

  // Password change revokes the session and returns to the login form.
  await expect(page).toHaveURL(/\/prihlasenie/);
  await login(page, email, "ReplacementPass!2026");
  await expect(page).not.toHaveURL(/\/prihlasenie/);
});
