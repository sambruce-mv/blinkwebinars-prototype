export const WEBINARS_ROUTES = {
  BASE: 'webinars',
  BY_ID: 'webinars/:id',
  UPLOAD_URL: 'webinars/:id/upload-url',
  CONFIRM_UPLOAD: 'webinars/:id/confirm-upload',
  PUBLISH: 'webinars/:id/publish',
  UNPUBLISH: 'webinars/:id/unpublish',
  SEGMENT_ANGLES: 'webinars/:id/segment-angles',
  LANDING: 'webinars/:id/landing',
  STREAM_URL: 'webinars/:id/stream-url',
  SALES_PAGE: 'webinars/:id/sales-page',
  FUNNEL_STATS: 'webinars/:id/funnel-stats',
} as const;
