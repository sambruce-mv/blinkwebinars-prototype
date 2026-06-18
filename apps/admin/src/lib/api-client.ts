import type {
  User,
  Post,
  Document,
  Webinar,
  FunnelStats,
  ViewerSummary,
  ViewerEvent,
  Viewer,
  QuizQuestionWithOptions,
  UpsertQuizInput,
} from '@mindvalley-ai-advanced/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

function getAccessToken(): string | null {
  return typeof window !== 'undefined'
    ? localStorage.getItem('admin_auth_token')
    : null;
}

function getRefreshToken(): string | null {
  return typeof window !== 'undefined'
    ? localStorage.getItem('admin_refresh_token')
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
      localStorage.setItem('admin_auth_token', newAccessToken);
      return newAccessToken;
    }
    return null;
  } catch {
    return null;
  }
}

function mergeEnvelope<T>(json: { data: unknown; meta?: unknown; error?: unknown }): T {
  const data = json.data ?? json;
  if (json.meta !== undefined && data !== null && typeof data === 'object' && !Array.isArray(data)) {
    return { ...(data as object), meta: json.meta } as T;
  }
  return data as T;
}

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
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
      return mergeEnvelope<T>(json);
    }

    localStorage.removeItem('admin_auth_token');
    localStorage.removeItem('admin_refresh_token');
    throw new Error('Session expired');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || 'API request failed');
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined as T;
  }
  const json = await response.json();
  return mergeEnvelope<T>(json);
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

export const adminApiClient = {
  users: {
    list: (page = 1, limit = 20, search?: string, role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN') => {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      if (role) params.set('role', role);
      return fetchApi<{ users: User[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(`/users?${params.toString()}`);
    },
    get: (id: string) => fetchApi<User>(`/users/${id}`),
    getActivity: (id: string) =>
      fetchApi<{
        viewers: Array<{
          id: string;
          webinarId: string;
          webinar: { id: string; title: string; hostName: string };
          watchChoice: string | null;
          createdAt: string;
          eventCount: number;
        }>;
      }>(`/users/${id}/activity`),
    updateRole: (id: string, role: 'USER' | 'ADMIN' | 'SUPER_ADMIN') =>
      fetchApi<User>(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
    delete: (id: string) => fetchApi<void>(`/users/${id}`, { method: 'DELETE' }),
  },
  posts: {
    list: (page = 1, limit = 20) => fetchApi<{ posts: Post[]; total: number }>(`/posts?page=${page}&limit=${limit}`),
    get: (id: string) => fetchApi<Post>(`/posts/${id}`),
    update: (id: string, data: Partial<Post>) => fetchApi<Post>(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  },
  documents: {
    list: (page = 1, limit = 20) => fetchApi<{ documents: Document[]; total: number }>(`/documents?page=${page}&limit=${limit}`),
    get: (id: string) => fetchApi<Document>(`/documents/${id}`),
    delete: (id: string) => fetchApi<void>(`/documents/${id}`, { method: 'DELETE' }),
  },
  auth: {
    login: (email: string, password: string) =>
      fetchApi<AuthTokenResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    google: (idToken: string) =>
      fetchApi<AuthTokenResponse>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      }),
    me: () => fetchApi<MeResponse>('/auth/me'),
  },
  webinars: {
    list: (page = 1, limit = 20) =>
      fetchApi<{ webinars: Webinar[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(
        `/webinars?page=${page}&limit=${limit}`,
      ),
    get: (id: string) => fetchApi<Webinar>(`/webinars/${id}`),
    create: (data: { title: string; hostName: string; description?: string }) =>
      fetchApi<Webinar>('/webinars', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { title?: string; hostName?: string; description?: string }) =>
      fetchApi<Webinar>(`/webinars/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/webinars/${id}`, { method: 'DELETE' }),
    publish: (id: string) => fetchApi<Webinar>(`/webinars/${id}/publish`, { method: 'POST' }),
    unpublish: (id: string) => fetchApi<Webinar>(`/webinars/${id}/unpublish`, { method: 'POST' }),
    requestUploadUrl: (id: string, data: { fileName: string; contentType: string }) =>
      fetchApi<{ uploadUrl: string; gcsPath: string }>(`/webinars/${id}/upload-url`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    confirmUpload: (id: string, data: { gcsPath: string; duration: number }) =>
      fetchApi<Webinar>(`/webinars/${id}/confirm-upload`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getFunnelStats: (id: string) => fetchApi<FunnelStats>(`/webinars/${id}/funnel-stats`),
  },
  viewers: {
    listByWebinar: (webinarId: string, page = 1, limit = 20) =>
      fetchApi<{ viewers: ViewerSummary[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(
        `/webinars/${webinarId}/viewers?page=${page}&limit=${limit}`,
      ),
    getTimeline: (viewerId: string) =>
      fetchApi<{ viewer: Viewer; events: ViewerEvent[] }>(
        `/viewer-events/viewer/${viewerId}/timeline`,
      ),
  },
  quiz: {
    get: (webinarId: string) =>
      fetchApi<{ questions: QuizQuestionWithOptions[] }>(`/webinars/${webinarId}/quiz`),
    upsert: (webinarId: string, data: UpsertQuizInput) =>
      fetchApi<{ questions: QuizQuestionWithOptions[] }>(`/webinars/${webinarId}/quiz`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },
};
