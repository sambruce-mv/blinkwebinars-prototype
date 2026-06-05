import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI
    ? [['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]]
    : [['html', { open: 'on-failure' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3002',
    trace: isCI ? 'retain-on-failure' : 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  // In CI, auto-start the servers. Locally, start them manually before running tests.
  ...(isCI
    ? {
        webServer: [
          {
            command: 'pnpm --filter api dev',
            url: 'http://localhost:3001/api/v1/health',
            reuseExistingServer: false,
            timeout: 60_000,
            cwd: '../..',
          },
          {
            command: 'pnpm --filter admin dev',
            url: 'http://localhost:3002',
            reuseExistingServer: false,
            timeout: 30_000,
            cwd: '../..',
          },
        ],
      }
    : {}),
});
