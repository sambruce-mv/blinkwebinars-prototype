import type { Page, Locator } from '@playwright/test';

export class NewPostPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly titleInput: Locator;
  readonly contentTextarea: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /create new post/i });
    this.titleInput = page.locator('input#title');
    this.contentTextarea = page.locator('textarea#content');
    this.submitButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.text-destructive');
  }

  async goto() {
    await this.page.goto('/posts/new');
  }

  async waitForLoad() {
    await this.heading.waitFor();
  }

  async fillForm(title: string, content: string) {
    await this.titleInput.fill(title);
    await this.contentTextarea.fill(content);
  }

  async submit() {
    await this.submitButton.click();
  }

  async createPost(title: string, content: string) {
    await this.fillForm(title, content);
    await this.submit();
  }

  async waitForRedirect() {
    await this.page.waitForURL('/posts');
  }

  async getErrorMessage(): Promise<string> {
    return this.errorMessage.textContent() ?? '';
  }

  async isOnPage(): Promise<boolean> {
    return this.page.url().includes('/posts/new');
  }
}
