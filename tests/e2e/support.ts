import { expect, type Page } from "@playwright/test";

/**
 * Shared helpers and seeded demo accounts for the acceptance E2E suite.
 * Passwords match the backend demo seed (per-role short passwords — see the backend README).
 */
export const DEMO = {
  customer: { email: "customer@cinema.test", password: "user" },
  manager: { email: "manager@cinema.test", password: "manager" },
  admin: { email: "admin@cinema.test", password: "admin" },
};

/** A unique email so registration scenarios never collide across runs. */
export function uniqueEmail(prefix = "e2e"): string {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.test`;
}

/** Log in through the real login form and wait until the session is active. */
export async function login(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/prihlasenie");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Heslo", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Prihlásiť sa" }).click();
  // On success the auth page redirects away from /prihlasenie.
  await expect(page).not.toHaveURL(/\/prihlasenie/);
}

/** Pick up to `count` free seats on the current booking page. Returns the chosen count. */
export async function pickFreeSeats(page: Page, count = 1): Promise<number> {
  const free = page.locator("button.seat:not(.unavailable):not(.selected)");
  await expect(free.first()).toBeVisible();
  const available = await free.count();
  const take = Math.min(count, available);
  for (let i = 0; i < take; i++) {
    // Re-query each time because classes change as seats are selected.
    await page
      .locator("button.seat:not(.unavailable):not(.selected)")
      .first()
      .click();
  }
  return take;
}

/** Open the first bookable screening from the programme and land on the booking page. */
export async function openFirstScreening(page: Page): Promise<void> {
  await page.goto("/");
  const showtime = page.locator('a.showtime[href^="/rezervovat/"]').first();
  await expect(showtime).toBeVisible();
  await showtime.click();
  await expect(page).toHaveURL(/\/rezervovat\//);
}
