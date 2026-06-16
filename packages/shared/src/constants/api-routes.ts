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
  WEBINARS: {
    BASE: '/webinars',
    BY_ID: '/webinars/:id',
    UPLOAD_URL: '/webinars/:id/upload-url',
    CONFIRM_UPLOAD: '/webinars/:id/confirm-upload',
    PUBLISH: '/webinars/:id/publish',
    SEGMENT_ANGLES: '/webinars/:id/segment-angles',
    LANDING: '/webinars/:id/landing',
    STREAM_URL: '/webinars/:id/stream-url',
    SALES_PAGE: '/webinars/:id/sales-page',
  },
  QUIZ: {
    BASE: '/webinars/:webinarId/quiz',
    SUBMIT: '/webinars/:webinarId/quiz/submit',
  },
  VIEWERS: {
    BASE: '/webinars/:webinarId/viewers',
    SCHEDULE: '/webinars/:webinarId/viewers/:viewerId/schedule',
  },
  VIEWER_EVENTS: {
    BASE: '/viewer-events',
    VIEWER_TIMELINE: '/viewer-events/viewers/:viewerId',
  },
} as const;
