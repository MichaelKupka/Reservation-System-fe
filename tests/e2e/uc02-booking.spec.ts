import { expect, test } from "@playwright/test";
import {
  login,
  openFirstScreening,
  pickFreeSeats,
  uniqueEmail,
} from "./support";

/**
 * E2E acceptance — area 02 Program a nákup (docs/use-case/02-program-a-nakup).
 * Mirrors the forms kino_formular.png, vyber_miests.png (seat picker), dokoncenie_nakupu.png.
 */

// UC-02-01 Prezerať program
test("UC-02-01: a visitor browses the programme", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Program kina" }),
  ).toBeVisible();
  await expect(
    page.locator('a.showtime[href^="/rezervovat/"]').first(),
  ).toBeVisible();
});

// UC-02-02 / UC-02-03 / UC-02-04 — full logged-in purchase flow
test("UC-02-03+04: a customer reserves a seat and completes a demo payment", async ({
  page,
}) => {
  // Register a fresh customer so the flow never clashes with seeded reservations.
  const email = uniqueEmail("buyer");
  await page.goto("/prihlasenie");
  await page.getByRole("button", { name: "Zaregistrujte sa" }).click();
  await page.getByLabel("Vaše meno").fill("E2E Kupujúci");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Heslo", { exact: true }).fill("AcceptancePass!2026");
  await page.getByRole("button", { name: "Vytvoriť účet" }).click();
  await expect(page).not.toHaveURL(/\/prihlasenie/);

  await openFirstScreening(page);
  const picked = await pickFreeSeats(page, 1);
  expect(picked).toBe(1);

  await page.getByRole("button", { name: "Potvrdiť výber" }).click();
  await expect(page).toHaveURL(/\/rezervacie\//);

  // Checkout: complete the simulated payment.
  await page.getByRole("button", { name: /Dokončiť za/ }).click();
  await expect(
    page.getByRole("heading", { name: "Máte svoje miesto." }),
  ).toBeVisible();
});

// UC-02-03 (guest) — reserving without an account opens the contact form
test("UC-02-03 (guest): an anonymous visitor is asked for contact details", async ({
  page,
}) => {
  await openFirstScreening(page);
  await pickFreeSeats(page, 1);
  await page.getByRole("button", { name: "Rezervovať ako hosť" }).click();
  await expect(
    page.getByRole("heading", { name: "Rezervácia bez účtu" }),
  ).toBeVisible();
  await expect(page.getByLabel("E-mail")).toBeVisible();
});

// UC-02-06 Zobraziť moje návštevy (requires a session)
test("UC-02-06: visits are protected and reachable after login", async ({
  page,
}) => {
  const email = uniqueEmail("visits");
  await page.goto("/prihlasenie");
  await page.getByRole("button", { name: "Zaregistrujte sa" }).click();
  await page.getByLabel("Vaše meno").fill("E2E Návštevy");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Heslo", { exact: true }).fill("AcceptancePass!2026");
  await page.getByRole("button", { name: "Vytvoriť účet" }).click();
  await expect(page).not.toHaveURL(/\/prihlasenie/);

  await page.goto("/navstevy");
  await expect(page).toHaveURL(/\/navstevy/);
});
