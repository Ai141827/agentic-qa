
import { test, expect } from '@playwright/test';

test('User can access the login page', async ({ page }) => {

  await page.goto('/');

  await expect(page).toHaveTitle(/Swag Labs/);

  await expect(
    page.locator('[data-test="username"]')
  ).toBeVisible();

  await expect(
    page.locator('[data-test="password"]')
  ).toBeVisible();

  await expect(
    page.locator('[data-test="login-button"]')
  ).toBeVisible();

});
