import { test as base, type Page } from '@playwright/test';
import { seedUser, cleanup, generateTestId } from '../utils/api-seed-helpers';
import { LoginPage } from '../pages/login-page';

interface TestUser {
  email: string;
  password: string;
  userId: string;
  firebaseUid: string;
  testId: string;
}

interface AuthFixtures {
  testUser: TestUser;
  authenticatedPage: Page;
}

export const test = base.extend<AuthFixtures>({
  testUser: async ({}, use, testInfo) => {
    const testId = generateTestId(testInfo.title);
    const user = await seedUser(testId);

    await use({ ...user, testId });

    await cleanup(testId);
  },

  authenticatedPage: async ({ page }, use, testInfo) => {
    const testId = generateTestId(testInfo.title);
    const user = await seedUser(testId);

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await loginPage.waitForRedirect();

    await use(page);

    await cleanup(testId);
  },
});

export { expect } from '@playwright/test';
