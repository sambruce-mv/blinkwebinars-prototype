import { test, expect } from '../../fixtures/auth-fixtures';
import { cleanup, generateTestId } from '../../utils/api-seed-helpers';
import { NewPostPage } from '../../pages/new-post-page';

test.describe('Create Post', () => {
  let testId: string;

  test.beforeEach(() => {
    testId = generateTestId('create-post');
  });

  test.afterEach(async () => {
    await cleanup(testId);
  });

  test('should create a new post and redirect to posts list', async ({
    authenticatedPage: page,
  }) => {
    const postTitle = `E2E New Post ${testId}`;
    const postContent = `This post was created by E2E test ${testId}`;

    const newPostPage = new NewPostPage(page);
    await newPostPage.goto();
    await newPostPage.waitForLoad();

    await newPostPage.createPost(postTitle, postContent);
    await newPostPage.waitForRedirect();

    expect(page.url()).toContain('/posts');
    await expect(page.getByText(postTitle)).toBeVisible();
  });
});
