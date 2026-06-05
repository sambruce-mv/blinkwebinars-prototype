import type { Page, Locator } from '@playwright/test';

export class SignupPage {
  readonly page: Page;
  readonly displayNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly signInLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.displayNameInput = page.locator('input#displayName');
    this.emailInput = page.locator('input#email');
    this.passwordInput = page.locator('input#password');
    this.submitButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.text-destructive');
    this.signInLink = page.locator('a[href="/login"]');
  }

  async goto() {
    await this.page.goto('/signup');
  }

  async signup(displayName: string, email: string, password: string) {
    await this.displayNameInput.fill(displayName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async waitForRedirect() {
    await this.page.waitForURL('/posts');
  }

  async getErrorMessage(): Promise<string> {
    return this.errorMessage.textContent() ?? '';
  }

  async isOnPage(): Promise<boolean> {
    return this.page.url().includes('/signup');
  }
}
