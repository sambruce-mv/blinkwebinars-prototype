import type { PostResponseDto, SearchResponseDto, PostListResponseDto } from '@mindvalley-ai-advanced/shared';

const API_URL = 'http://localhost:3001/api/v1';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || 'API request failed');
  }

  const json = await response.json();
  return json.data ?? json;
}

export const mobileApiClient = {
  posts: {
    list: (page = 1, limit = 20) => fetchApi<PostListResponseDto>(`/posts?page=${page}&limit=${limit}`),
    get: (id: string) => fetchApi<PostResponseDto>(`/posts/${id}`),
    create: (data: { title: string; content: string }) =>
      fetchApi<PostResponseDto>('/posts', { method: 'POST', body: JSON.stringify(data) }),
  },
  search: (query: string, topK = 5) =>
    fetchApi<SearchResponseDto>('/search', { method: 'POST', body: JSON.stringify({ query, topK }) }),
};
