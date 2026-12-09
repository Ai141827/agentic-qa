import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test('Registered user submits correct registered email address', async ({ page }) => {
  // Navigate to the password reset form
  await page.goto(BASE_URL);

  // Verify the page heading is displayed
  await expect(page).toHaveTitle('Password Reset');
  await expect(page.locator('h1')).toContainText('Reset Your Password');

  // Enter a registered email address (test@example.com)
  const emailInput = page.getByLabel('Email Address');
  await emailInput.fill('test@example.com');

  // Submit the form
  await page.getByRole('button', { name: 'Send Reset Link' }).click();

  // Verify the system validates email and initiates password reset request
  // Expected result: green message indicating success
  const messageArea = page.locator('#message');

  await expect(messageArea).toHaveText(
    'Password reset link has been sent!'
  );

  await expect(messageArea).toHaveClass('success');
});