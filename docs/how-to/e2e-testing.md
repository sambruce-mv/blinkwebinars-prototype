# E2E Testing Guide

## Architecture

E2E tests use **Playwright** to automate browser interactions against the running web and admin apps. Test data is managed through **API seed endpoints** that create and clean up users, posts, and other entities via the API.

```
Browser (Playwright)  →  Web/Admin App (Next.js)  →  API (NestJS)
                                                          ↓
Test Setup (seed helpers)  →  API Seed Endpoints  →  PostgreSQL + Identity Platform
```

### Key Concepts

- **Test isolation**: Each test gets a unique `testId` that namespaces all seed data. Cleanup removes everything associated with that `testId`.
- **Page Object Model (POM)**: UI interactions are encapsulated in page objects. Tests never interact with selectors directly.
- **Fixtures**: Playwright fixtures handle user seeding, authentication, and cleanup automatically.
- **No assertions in POMs**: Page objects expose state and actions. Tests do the asserting.

## Prerequisites

1. **Running API** with database access and Identity Platform credentials
2. **Google Identity Platform** enabled with email/password provider
3. **`E2E_TEST_API_KEY`** set in the API's `.env.local` and in the test app's environment
4. **Playwright browsers** installed: `npx playwright install`

## Environment Variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `E2E_TEST_API_KEY` | API `.env.local` | Authenticates seed endpoint requests |
| `E2E_TEST_API_KEY` | Web/Admin `.env.local` | Passed to test helpers |
| `BASE_URL` | Test env (optional) | Override app URL (default: `http://localhost:3000` / `3002`) |
| `TEST_API_URL` | Test env (optional) | Override API URL (default: `http://localhost:3001/api/v1`) |

## Running Tests

### Web App

```bash
# Run all e2e tests (all browsers)
pnpm --filter web test:e2e

# Run only chromium
pnpm --filter web test:e2e:chromium

# Run with browser visible
pnpm --filter web test:e2e:headed

# Run with Playwright debugger
pnpm --filter web test:e2e:debug

# Run with Playwright UI mode
pnpm --filter web test:e2e:ui

# Run only smoke tests (no auth/seed needed)
pnpm --filter web test:e2e:smoke
```

### Admin App

```bash
pnpm --filter admin test:e2e
pnpm --filter admin test:e2e:chromium
pnpm --filter admin test:e2e:headed
pnpm --filter admin test:e2e:ui
pnpm --filter admin test:e2e:smoke
```

### All Apps

```bash
pnpm test:e2e
```

## Folder Structure

```
apps/web/tests/
├── config/
│   └── test-config.ts           # URLs, timeouts, feature flags
├── fixtures/
│   └── auth-fixtures.ts         # testUser, authenticatedPage fixtures
├── pages/                       # Page Object Models
│   ├── login-page.ts
│   ├── signup-page.ts
│   ├── posts-list-page.ts
│   ├── post-detail-page.ts
│   └── new-post-page.ts
├── utils/
│   └── api-seed-helpers.ts      # seedUser(), seedPost(), cleanup()
├── smoke/                       # No auth required
│   ├── homepage.spec.ts
│   └── posts-list.spec.ts
└── regression/                  # Auth + seed required
    ├── auth/
    │   ├── login.spec.ts
    │   ├── signup.spec.ts
    │   └── logout.spec.ts
    └── posts/
        ├── view-posts.spec.ts
        └── create-post.spec.ts
```

## API Seed Endpoints

All endpoints require the `X-E2E-API-Key` header and are disabled in production.

| Endpoint | Method | Body | Returns |
|----------|--------|------|---------|
| `/api/v1/test/seed/user` | POST | `{ testId, role?: "USER" \| "ADMIN" }` | `{ email, password, userId, firebaseUid }` |
| `/api/v1/test/seed/post` | POST | `{ testId, authorId, title, content, status? }` | Post object |
| `/api/v1/test/seed/cleanup` | POST | `{ testId }` | `{ cleaned: boolean }` |

## Adding New Tests

### 1. Create a Page Object (if needed)

```typescript
// tests/pages/my-page.ts
import type { Page, Locator } from '@playwright/test';

export class MyPage {
  readonly page: Page;
  readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /my page/i });
  }

  async goto() {
    await this.page.goto('/my-page');
  }

  async waitForLoad() {
    await this.heading.waitFor();
  }
}
```

### 2. Write a Smoke Test (no auth)

```typescript
// tests/smoke/my-page.spec.ts
import { test, expect } from '@playwright/test';
import { MyPage } from '../pages/my-page';

test('should load my page', async ({ page }) => {
  const myPage = new MyPage(page);
  await myPage.goto();
  await expect(myPage.heading).toBeVisible();
});
```

### 3. Write a Regression Test (with auth)

```typescript
// tests/regression/my-feature.spec.ts
import { test, expect } from '../fixtures/auth-fixtures';

test('should do something when logged in', async ({ authenticatedPage: page }) => {
  // page is already logged in
  await page.goto('/my-page');
  // ...assertions
});
```

## Blocked / Future Work

- **Admin regression tests**: Admin login is implemented. Tests can be added for admin auth and dashboard flows
- **Search e2e tests**: Blocked until Pinecone is available in test environments
- **Document upload e2e tests**: Blocked until admin login + document page data fetching are implemented
- **CI pipeline integration**: Add e2e test step to `.github/workflows/ci.yml`
