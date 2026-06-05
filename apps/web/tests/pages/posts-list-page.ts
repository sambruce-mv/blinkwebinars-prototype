import type { Page, Locator } from '@playwright/test';

export class PostsListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly createPostButton: Locator;
  readonly postCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /posts/i });
    this.createPostButton = page.getByRole('link', { name: /create post/i });
    this.postCards = page.locator('[data-testid="post-card"]').or(page.locator('article'));
  }

  async goto() {
    await this.page.goto('/posts');
  }

  async waitForLoad() {
    await this.heading.waitFor();
  }

  async getPostCount(): Promise<number> {
    return this.postCards.count();
  }

  async clickPost(title: string) {
    await this.page.getByText(title).first().click();
  }

  async isOnPage(): Promise<boolean> {
    return this.page.url().includes('/posts') && !this.page.url().includes('/posts/');
  }
}
