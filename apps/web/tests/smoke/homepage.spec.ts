import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load the homepage with expected content', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /mindvalley ai advanced/i })).toBeVisible();
    await expect(page.getByText(/ai-powered knowledge platform/i)).toBeVisible();
  });

  test('should have navigation links', async ({ page }) => {
    await page.goto('/');

    const browsePostsLink = page.getByRole('link', { name: /browse posts/i });
    await expect(browsePostsLink).toBeVisible();

    const searchLink = page.getByRole('link', { name: /search documents/i });
    await expect(searchLink).toBeVisible();
  });

  test('should navigate to posts page from CTA', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /browse posts/i }).click();
    await page.waitForURL('/posts');

    expect(page.url()).toContain('/posts');
  });
});
