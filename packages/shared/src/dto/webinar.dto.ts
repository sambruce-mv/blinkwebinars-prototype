import type {
  Webinar,
  Viewer,
  ViewerEvent,
  ViewerEventType,
  QuizQuestion,
  QuizOption,
  SegmentAngle,
  SalesPageVariant,
  SalesPageVariantContent,
} from '../types/webinar';

export interface WebinarResponseDto extends Webinar {}

export interface WebinarListResponseDto {
  webinars: WebinarResponseDto[];
  total: number;
  page: number;
  limit: number;
}

export interface UploadUrlResponseDto {
  uploadUrl: string;
  gcsPath: string;
  expiresAt: string;
}

export interface ViewerEventResponseDto extends Omit<ViewerEvent, 'payload'> {
  payload: Record<string, unknown>;
}

export interface ViewerEventListResponseDto {
  events: ViewerEventResponseDto[];
  total: number;
  page: number;
  limit: number;
}

export interface ViewerTimelineResponseDto {
  viewer: Viewer;
  events: ViewerEventResponseDto[];
}

export interface QuizOptionResponseDto extends QuizOption {}

export interface QuizQuestionResponseDto extends QuizQuestion {
  options: QuizOptionResponseDto[];
}

export interface QuizResponseDto {
  questions: QuizQuestionResponseDto[];
}

export interface SubmitQuizResponseDto {
  segment: string;
}

export interface ViewerResponseDto extends Viewer {}

export interface RegisterViewerResponseDto {
  viewer: ViewerResponseDto;
}

export interface LandingPageResponseDto {
  webinar: WebinarResponseDto;
  landing: SegmentAngle | null;
}

export interface VideoStreamUrlResponseDto {
  streamUrl: string;
  expiresAt: string | null;
}

export interface ScheduleViewerResponseDto {
  viewer: ViewerResponseDto;
}

export interface SalesPageResponseDto {
  variant: SalesPageVariant;
  watchDepthPct: number;
  content: SalesPageVariantContent & { ctaUrl: string };
}
