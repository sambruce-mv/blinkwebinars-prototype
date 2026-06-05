import { test, expect } from '@playwright/test';
import { AdminLoginPage } from '../pages/admin-login-page';

test.describe('Admin Login Page', () => {
  test('should load the admin login page', async ({ page }) => {
    const loginPage = new AdminLoginPage(page);
    await loginPage.goto();
    await loginPage.waitForLoad();

    await expect(loginPage.heading).toBeVisible();
  });

  test('should display login form with email and password fields', async ({
    page,
  }) => {
    const loginPage = new AdminLoginPage(page);
    await loginPage.goto();
    await loginPage.waitForLoad();

    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect(loginPage.submitButton).toHaveText(/sign in/i);
  });
});
