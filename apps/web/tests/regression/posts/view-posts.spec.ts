import { test, expect } from '../../fixtures/auth-fixtures';
import { seedPost, cleanup, generateTestId } from '../../utils/api-seed-helpers';
import { PostsListPage } from '../../pages/posts-list-page';
import { PostDetailPage } from '../../pages/post-detail-page';

test.describe('View Posts', () => {
  let testId: string;

  test.beforeEach(() => {
    testId = generateTestId('view-posts');
  });

  test.afterEach(async () => {
    await cleanup(testId);
  });

  test('should display a seeded post in the posts list', async ({
    page,
    testUser,
  }) => {
    const postTitle = `E2E Post ${testId}`;
    await seedPost(testId, {
      authorId: testUser.userId,
      title: postTitle,
      content: `E2E test content for ${testId}`,
    });

    const postsPage = new PostsListPage(page);
    await postsPage.goto();
    await postsPage.waitForLoad();

    await expect(page.getByText(postTitle)).toBeVisible();
  });

  test('should navigate to post detail page', async ({
    page,
    testUser,
  }) => {
    const postTitle = `E2E Detail ${testId}`;
    const postContent = `Detailed content for ${testId}`;
    await seedPost(testId, {
      authorId: testUser.userId,
      title: postTitle,
      content: postContent,
    });

    const postsPage = new PostsListPage(page);
    await postsPage.goto();
    await postsPage.waitForLoad();

    await postsPage.clickPost(postTitle);

    const detailPage = new PostDetailPage(page);
    await detailPage.waitForLoad();

    const title = await detailPage.getTitle();
    expect(title).toBe(postTitle);

    const content = await detailPage.getContent();
    expect(content).toBe(postContent);
  });
});
