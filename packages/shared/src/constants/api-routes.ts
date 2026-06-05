export const API_ROUTES = {
  AUTH: {
    BASE: '/auth',
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },
  USERS: {
    BASE: '/users',
    BY_ID: '/users/:id',
  },
  POSTS: {
    BASE: '/posts',
    BY_ID: '/posts/:id',
  },
  DOCUMENTS: {
    BASE: '/documents',
    BY_ID: '/documents/:id',
    UPLOAD: '/documents/upload',
  },
  SEARCH: {
    BASE: '/search',
  },
  HEALTH: {
    BASE: '/health',
  },
} as const;
