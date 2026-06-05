export const testConfig = {
  baseURL: process.env.BASE_URL || 'http://localhost:3002',
  apiBaseURL: process.env.TEST_API_URL || 'http://localhost:3001/api/v1',
  e2eApiKey: process.env.E2E_TEST_API_KEY || '',
  isCI: !!process.env.CI,
  timeouts: {
    SHORT: 5_000,
    MEDIUM: 10_000,
    LONG: 30_000,
    PAGE_LOAD: 10_000,
    FORM_SUBMIT: 5_000,
    API_RESPONSE: 15_000,
  },
} as const;
