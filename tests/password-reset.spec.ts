import { test, expect } from '@playwright/test';

test('Password reset page displays correctly', async ({ page }) => {

  // Open the password reset application
  await page.goto('file://' + process.cwd() + '/demo-app/public/index.html');

  // Verify the page heading
  await expect(
    page.getByRole('heading', { name: 'Reset Your Password' })
  ).toBeVisible();

  // Verify the email input
  await expect(
    page.getByLabel('Email Address')
  ).toBeVisible();

  // Verify the submit button
  await expect(
    page.getByRole('button', { name: 'Send Reset Link' })
  ).toBeVisible();

});