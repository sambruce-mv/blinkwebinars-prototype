import type { Page, Locator } from '@playwright/test';

export class PostDetailPage {
  readonly page: Page;
  readonly title: Locator;
  readonly content: Locator;
  readonly statusBadge: Locator;
  readonly authorName: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[class*="CardTitle"]').first();
    this.content = page.locator('.prose');
    this.statusBadge = page.locator('[class*="Badge"]');
    this.authorName = page.locator('.text-muted-foreground').first();
    this.backButton = page.getByRole('link', { name: /back to posts/i });
  }

  async waitForLoad() {
    await this.title.waitFor();
  }

  async getTitle(): Promise<string> {
    return this.title.textContent() ?? '';
  }

  async getContent(): Promise<string> {
    return this.content.textContent() ?? '';
  }

  async goBack() {
    await this.backButton.click();
  }

  async isOnPage(): Promise<boolean> {
    const url = this.page.url();
    return /\/posts\/[^/]+$/.test(url);
  }
}
