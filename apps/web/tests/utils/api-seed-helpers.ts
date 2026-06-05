import { testConfig } from '../config/test-config';

interface SeedUserResponse {
  data: {
    email: string;
    password: string;
    userId: string;
    firebaseUid: string;
  };
}

interface SeedPostResponse {
  data: {
    id: string;
    title: string;
    content: string;
    status: string;
    authorId: string;
    createdAt: string;
    updatedAt: string;
    author: {
      id: string;
      displayName: string;
      photoUrl: string | null;
    };
  };
}

interface CleanupResponse {
  data: {
    cleaned: boolean;
  };
}

function getHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'X-E2E-API-Key': testConfig.e2eApiKey,
  };
}

export function generateTestId(testTitle: string): string {
  const sanitized = testTitle
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .slice(0, 20);
  const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${sanitized}-${unique}`;
}

export async function seedUser(
  testId: string,
  role: 'USER' | 'ADMIN' = 'USER',
): Promise<SeedUserResponse['data']> {
  const response = await fetch(`${testConfig.apiBaseURL}/test/seed/user`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ testId, role }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to seed user: ${response.status} ${errorBody}`);
  }

  const json: SeedUserResponse = await response.json();
  return json.data;
}

export async function seedPost(
  testId: string,
  params: { authorId: string; title: string; content: string; status?: string },
): Promise<SeedPostResponse['data']> {
  const response = await fetch(`${testConfig.apiBaseURL}/test/seed/post`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ testId, ...params }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to seed post: ${response.status} ${errorBody}`);
  }

  const json: SeedPostResponse = await response.json();
  return json.data;
}

export async function cleanup(testId: string): Promise<void> {
  const response = await fetch(`${testConfig.apiBaseURL}/test/seed/cleanup`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ testId }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.warn(`Cleanup warning for testId ${testId}: ${response.status} ${errorBody}`);
  }
}
