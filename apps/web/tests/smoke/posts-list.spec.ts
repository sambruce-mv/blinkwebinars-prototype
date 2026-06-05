import { test, expect } from '@playwright/test';
import { PostsListPage } from '../pages/posts-list-page';

test.describe('Posts List', () => {
  test('should load the posts page', async ({ page }) => {
    const postsPage = new PostsListPage(page);
    await postsPage.goto();
    await postsPage.waitForLoad();

    await expect(postsPage.heading).toBeVisible();
  });

  test('should display posts page without errors', async ({ page }) => {
    await page.goto('/posts');

    // Page should load without showing an error state
    await expect(page.getByText(/failed to load/i)).not.toBeVisible();
  });
});
