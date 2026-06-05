import { test, expect } from '@playwright/test';
import { SignupPage } from '../../pages/signup-page';
import { cleanup, generateTestId } from '../../utils/api-seed-helpers';

test.describe('Signup', () => {
  let testId: string;

  test.beforeEach(() => {
    testId = generateTestId('signup');
  });

  test.afterEach(async () => {
    await cleanup(testId);
  });

  test('should register a new account and redirect to posts', async ({
    page,
  }) => {
    const signupPage = new SignupPage(page);
    await signupPage.goto();

    const email = `e2e-signup-${testId}@mindvalley-test.com`;
    await signupPage.signup('E2E Test User', email, 'E2eTestPass123!');
    await signupPage.waitForRedirect();

    expect(page.url()).toContain('/posts');
  });

  test('should have link to login page', async ({ page }) => {
    const signupPage = new SignupPage(page);
    await signupPage.goto();

    await expect(signupPage.signInLink).toBeVisible();
    await signupPage.signInLink.click();

    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });
});
