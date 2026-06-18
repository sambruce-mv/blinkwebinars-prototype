import { Role } from './user';

export enum WatchChoice {
  WATCH_NOW = 'WATCH_NOW',
  WATCH_LATER = 'WATCH_LATER',
}

export enum WebinarStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export interface SegmentAngle {
  headline: string;
  promise: string;
}

export enum SalesPageVariant {
  DROPDOWN = 'DROPDOWN',
  SPECIAL = 'SPECIAL',
}

export interface SalesPageVariantContent {
  headline: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface SalesPageConfig {
  dropdown: SalesPageVariantContent;
  special: SalesPageVariantContent;
}

export enum ViewerEventType {
  QUIZ_START = 'QUIZ_START',
  ANSWER_SELECTED = 'ANSWER_SELECTED',
  SEGMENT_ASSIGNED = 'SEGMENT_ASSIGNED',
  QUIZ_COMPLETE = 'QUIZ_COMPLETE',
  PAGE_VIEW = 'PAGE_VIEW',
  FORM_FOCUS = 'FORM_FOCUS',
  REGISTER = 'REGISTER',
  SOURCE_ATTRIBUTED = 'SOURCE_ATTRIBUTED',
  WATCH_CHOICE = 'WATCH_CHOICE',
  SCHEDULED_AT = 'SCHEDULED_AT',
  REMINDER_SENT = 'REMINDER_SENT',
  SHOWED_UP = 'SHOWED_UP',
  PLAY = 'PLAY',
  PAUSE = 'PAUSE',
  PROGRESS = 'PROGRESS',
  REWATCH = 'REWATCH',
  DROP_OFF = 'DROP_OFF',
  COMPLETE = 'COMPLETE',
  VARIANT_SERVED = 'VARIANT_SERVED',
  OFFER_VIEW = 'OFFER_VIEW',
  CTA_CLICK = 'CTA_CLICK',
  EMAIL_SENT = 'EMAIL_SENT',
  EMAIL_DELIVERED = 'EMAIL_DELIVERED',
  EMAIL_OPEN = 'EMAIL_OPEN',
  EMAIL_CLICK = 'EMAIL_CLICK',
}

export interface Webinar {
  id: string;
  title: string;
  description: string | null;
  hostName: string;
  videoUrl: string | null;
  duration: number | null;
  status: WebinarStatus;
  segmentAngles: Record<string, SegmentAngle> | null;
  salesPageConfig: SalesPageConfig | null;
  hostId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizQuestion {
  id: string;
  webinarId: string;
  text: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizOption {
  id: string;
  questionId: string;
  text: string;
  segmentTag: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizQuestionWithOptions extends QuizQuestion {
  options: QuizOption[];
}

export interface Viewer {
  id: string;
  email: string;
  name: string | null;
  segment: string | null;
  watchChoice: WatchChoice | null;
  scheduledAt: Date | null;
  timezone: string | null;
  webinarId: string;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ViewerEvent {
  id: string;
  eventType: ViewerEventType;
  payload: Record<string, unknown>;
  occurredAt: Date;
  webinarId: string;
  viewerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FunnelStepData {
  label: string;
  eventType: string;
  count: number;
  /** Percentage of step-1 viewers who reached this step (0–100) */
  rateFromTop: number;
  /** Percentage of previous-step viewers who reached this step (0–100) */
  rateFromPrev: number;
}

export interface EmailStats {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
}

export interface FunnelStats {
  webinarId: string;
  steps: FunnelStepData[];
  email: EmailStats;
}

export interface ViewerSummary {
  id: string;
  email: string;
  name: string | null;
  segment: string | null;
  watchChoice: WatchChoice | null;
  createdAt: Date;
  userRole: Role | null;
}
