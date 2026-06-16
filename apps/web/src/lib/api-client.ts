import type {
  PostResponseDto,
  PostListResponseDto,
  SearchResponseDto,
  QuizResponseDto,
  SubmitQuizResponseDto,
  RegisterViewerResponseDto,
  LandingPageResponseDto,
  VideoStreamUrlResponseDto,
  ScheduleViewerResponseDto,
  SalesPageResponseDto,
  WebinarResponseDto,
  WebinarListResponseDto,
} from '@mindvalley-ai-advanced/shared';

// In the browser use the same-origin proxy route to avoid IAP cross-origin redirects.
// On the server (SSR / route handlers) call the API directly.
const API_URL =
  typeof window !== 'undefined'
    ? '/api/proxy'
    : (process.env.SERVER_API_URL ??
        process.env.NEXT_PUBLIC_API_URL ??
        'http://localhost:3001/api/v1');

function getAccessToken(): string | null {
  return typeof window !== 'undefined'
    ? localStorage.getItem('auth_token')
    : null;
}

function getRefreshToken(): string | null {
  return typeof window !== 'undefined'
    ? localStorage.getItem('refresh_token')
    : null;
}

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) return null;

    const json = await response.json();
    const newAccessToken = json.data?.accessToken ?? json.accessToken;
    if (newAccessToken) {
      localStorage.setItem('auth_token', newAccessToken);
      return newAccessToken;
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (response.status === 401 && getRefreshToken()) {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });
    }

    const newToken = await refreshPromise;
    if (newToken) {
      const retryResponse = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${newToken}`,
          ...options.headers,
        },
      });

      if (!retryResponse.ok) {
        const error = await retryResponse.json().catch(() => ({}));
        throw new Error(error?.error?.message || 'API request failed');
      }

      const json = await retryResponse.json();
      return json.data ?? json;
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    throw new Error('Session expired');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || 'API request failed');
  }

  const json = await response.json();
  return json.data ?? json;
}

interface AuthTokenResponse {
  user: {
    id: string;
    email: string;
    displayName: string | null;
    photoUrl: string | null;
    role: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface MeResponse {
  id: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
  role: string;
}

export const apiClient = {
  posts: {
    list: (page = 1, limit = 20) =>
      fetchApi<PostListResponseDto>(`/posts?page=${page}&limit=${limit}`),
    get: (id: string) => fetchApi<PostResponseDto>(`/posts/${id}`),
    create: (data: { title: string; content: string }) =>
      fetchApi<PostResponseDto>('/posts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (
      id: string,
      data: { title?: string; content?: string; status?: string },
    ) =>
      fetchApi<PostResponseDto>(`/posts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      fetchApi<void>(`/posts/${id}`, { method: 'DELETE' }),
  },
  webinars: {
    list: (page = 1, limit = 10) =>
      fetchApi<WebinarListResponseDto>(`/webinars?page=${page}&limit=${limit}`),
    get: (id: string) => fetchApi<WebinarResponseDto>(`/webinars/${id}`),
    getLanding: (webinarId: string, segment?: string) =>
      fetchApi<LandingPageResponseDto>(
        `/webinars/${webinarId}/landing${segment ? `?segment=${encodeURIComponent(segment)}` : ''}`,
      ),
    getStreamUrl: (id: string, viewerId?: string) =>
      fetchApi<VideoStreamUrlResponseDto>(
        `/webinars/${id}/stream-url${viewerId ? `?viewerId=${encodeURIComponent(viewerId)}` : ''}`,
      ),
    getSalesPage: (id: string, viewerId?: string) =>
      fetchApi<SalesPageResponseDto>(
        `/webinars/${id}/sales-page${viewerId ? `?viewerId=${encodeURIComponent(viewerId)}` : ''}`,
      ),
  },
  quiz: {
    get: (webinarId: string) =>
      fetchApi<QuizResponseDto>(`/webinars/${webinarId}/quiz`),
    submit: (webinarId: string, answers: { questionId: string; optionId: string }[]) =>
      fetchApi<SubmitQuizResponseDto>(`/webinars/${webinarId}/quiz/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      }),
  },
  viewers: {
    register: (
      webinarId: string,
      data: { name: string; email: string; segment?: string; source?: string; campaign?: string },
    ) =>
      fetchApi<RegisterViewerResponseDto>(`/webinars/${webinarId}/viewers`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    schedule: (
      webinarId: string,
      viewerId: string,
      data: { choice: 'WATCH_NOW' | 'WATCH_LATER'; scheduledAt?: string; timezone?: string },
    ) =>
      fetchApi<ScheduleViewerResponseDto>(
        `/webinars/${webinarId}/viewers/${viewerId}/schedule`,
        { method: 'PATCH', body: JSON.stringify(data) },
      ),
  },
  viewerEvents: {
    record: (data: {
      webinarId: string;
      viewerId?: string;
      eventType: string;
      payload?: Record<string, unknown>;
      occurredAt?: string;
    }) =>
      fetchApi<unknown>('/viewer-events', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  search: (query: string, topK = 5) =>
    fetchApi<SearchResponseDto>('/search', {
      method: 'POST',
      body: JSON.stringify({ query, topK }),
    }),
  auth: {
    login: (email: string, password: string) =>
      fetchApi<AuthTokenResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string, displayName?: string) =>
      fetchApi<AuthTokenResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, displayName }),
      }),
    google: (idToken: string) =>
      fetchApi<AuthTokenResponse>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      }),
    me: () => fetchApi<MeResponse>('/auth/me'),
  },
};
