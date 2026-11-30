import { expect, test } from '@playwright/test';

const ADMIN = process.env.E2E_ADMIN_URL ?? 'http://localhost:3001/admin';

test('visitor: homepage → solar system → planet → mission → quiz result', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Solar System' }).click();
  await page.getByRole('link', { name: /Mars/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Mars', level: 1 })).toBeVisible();
  await expect(page.getByText('Scientific data')).toBeVisible();

  await page.goto('/missions/perseverance');
  await expect(page.getByText('Mission updates')).toBeVisible();

  await page.goto('/quiz/solar-system-essentials');
  await page.getByRole('button', { name: 'Start quiz' }).click();
  page.on('dialog', (d) => d.accept());
  for (;;) {
    await page.locator('label').filter({ has: page.locator('input') }).first().click();
    const submit = page.getByRole('button', { name: 'Submit answers' });
    if (await submit.isVisible()) {
      await submit.click();
      break;
    }
    await page.getByRole('button', { name: 'Next →' }).click();
  }
  await expect(page).toHaveURL(/\/quiz\/results\//);
  await expect(page.getByText('Review')).toBeVisible();
});

test('super admin: sign in and see the dashboard', async ({ page }) => {
  test.skip(!process.env.E2E_ADMIN_EMAIL, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD');
  await page.goto(`${ADMIN}/login`);
  await page.getByLabel('Email').fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel('Password').fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
