import type { Page, Locator } from '@playwright/test';

export class AdminLoginPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /admin sign in/i });
    this.emailInput = page.locator('input#email');
    this.passwordInput = page.locator('input#password');
    this.submitButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.text-destructive');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async waitForLoad() {
    await this.heading.waitFor();
  }

  async isOnPage(): Promise<boolean> {
    return this.page.url().includes('/login');
  }
}
