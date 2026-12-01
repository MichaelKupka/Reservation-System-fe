import { expect, test } from "@playwright/test";
import { DEMO, login } from "./support";

/**
 * E2E acceptance — staff areas 03 Správa programu, 04 Prevádzka kina, 05 Administrácia.
 * Mirrors the forms vytvorenie-uprava-filmu.png, vytvorenie-uprava-saly.png.
 */

// UC-05-03 (perm): a customer cannot reach the staff console
test("staff console is blocked for a customer", async ({ page }) => {
  await login(page, DEMO.customer.email, DEMO.customer.password);
  await page.goto("/sprava");
  // Protected staff redirects a USER back to the programme (root), away from /sprava.
  await expect(page).not.toHaveURL(/\/sprava/);
  await expect(page.getByRole("heading", { name: "Za oponou." })).toHaveCount(
    0,
  );
});

// UC-03-03 / UC-04: a manager reaches the operations console with programme and check-in
test("UC-03/04: a manager opens the operations console", async ({ page }) => {
  await login(page, DEMO.manager.email, DEMO.manager.password);
  await page.goto("/sprava");
  await expect(page.getByRole("heading", { name: "Za oponou." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Program" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Kontrola vstupu" }),
  ).toBeVisible();
});

// UC-03-01: a manager opens the films management tab
test("UC-03-01: a manager opens the films tab", async ({ page }) => {
  await login(page, DEMO.manager.email, DEMO.manager.password);
  await page.goto("/sprava");
  await page.getByRole("button", { name: "Filmy" }).click();
  await expect(page.getByRole("button", { name: "Program" })).toBeVisible();
});

// UC-05-02 / UC-05-05: an admin sees the admin-only tabs (accounts, audit)
test("UC-05: an admin sees accounts and audit tabs", async ({ page }) => {
  await login(page, DEMO.admin.email, DEMO.admin.password);
  await page.goto("/sprava");
  await expect(page.getByRole("heading", { name: "Za oponou." })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Používatelia" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Zásahy" })).toBeVisible();
});

// UC-04-03: a manager opens the admission check-in form
test("UC-04-03: a manager opens the admission check-in", async ({ page }) => {
  await login(page, DEMO.manager.email, DEMO.manager.password);
  await page.goto("/sprava");
  await page.getByRole("button", { name: "Kontrola vstupu" }).click();
  await expect(page.getByRole("heading", { name: "Za oponou." })).toBeVisible();
});
