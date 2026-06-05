import { test, expect } from '../../fixtures/auth-fixtures';

test.describe('Logout', () => {
  test('should logout and show sign in button', async ({
    authenticatedPage: page,
  }) => {
    // User is already logged in via the authenticatedPage fixture
    const signOutButton = page.getByRole('button', { name: /sign out/i });
    await expect(signOutButton).toBeVisible();

    await signOutButton.click();

    // After logout, the Sign In link should appear
    const signInLink = page.getByRole('link', { name: /sign in/i });
    await expect(signInLink).toBeVisible({ timeout: 10_000 });
  });
});
