import { test, expect } from '../../fixtures/auth-fixtures';
import { LoginPage } from '../../pages/login-page';

test.describe('Login', () => {
  test('should login with valid credentials and redirect to posts', async ({
    page,
    testUser,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login(testUser.email, testUser.password);
    await loginPage.waitForRedirect();

    expect(page.url()).toContain('/posts');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login('nonexistent@example.com', 'WrongPassword123!');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(/invalid/i);
  });

  test('should have link to signup page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(loginPage.signUpLink).toBeVisible();
    await loginPage.signUpLink.click();

    await page.waitForURL('/signup');
    expect(page.url()).toContain('/signup');
  });
});
