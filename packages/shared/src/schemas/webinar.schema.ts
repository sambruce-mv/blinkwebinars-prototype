import { z } from 'zod';
import { ViewerEventType, WatchChoice } from '../types/webinar';
import { paginationSchema } from './common.schema';

export const createWebinarSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  hostName: z.string().min(1, 'Host name is required').max(100),
});

export const updateWebinarSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  hostName: z.string().min(1).max(100).optional(),
});

export const requestUploadUrlSchema = z.object({
  fileName: z.string().min(1, 'File name is required'),
  contentType: z.enum([
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-matroska',
  ]),
});

export const confirmUploadSchema = z.object({
  gcsPath: z.string().min(1, 'GCS path is required'),
  duration: z.number().int().positive('Duration must be a positive integer (seconds)'),
});

export const recordEventSchema = z.object({
  webinarId: z.string().uuid('webinarId must be a valid UUID'),
  viewerId: z.string().uuid('viewerId must be a valid UUID').optional(),
  eventType: z.nativeEnum(ViewerEventType),
  payload: z.record(z.string(), z.unknown()).optional().default({}),
  occurredAt: z.string().datetime().optional(),
});

export const queryEventsSchema = z.object({
  webinarId: z.string().uuid().optional(),
  viewerId: z.string().uuid().optional(),
  eventType: z.nativeEnum(ViewerEventType).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type CreateWebinarInput = z.infer<typeof createWebinarSchema>;
export type UpdateWebinarInput = z.infer<typeof updateWebinarSchema>;
export type RequestUploadUrlInput = z.infer<typeof requestUploadUrlSchema>;
export type ConfirmUploadInput = z.infer<typeof confirmUploadSchema>;
export type RecordEventInput = z.input<typeof recordEventSchema>;
export type QueryEventsInput = z.infer<typeof queryEventsSchema>;

export const quizOptionSchema = z.object({
  text: z.string().min(1, 'Option text is required').max(500),
  segmentTag: z.string().min(1, 'Segment tag is required').max(100),
  displayOrder: z.number().int().min(0),
});

export const quizQuestionSchema = z.object({
  text: z.string().min(1, 'Question text is required').max(500),
  displayOrder: z.number().int().min(0),
  options: z.array(quizOptionSchema).min(2, 'At least 2 options required').max(6),
});

export const upsertQuizSchema = z.object({
  questions: z
    .array(quizQuestionSchema)
    .min(3, 'Quiz must have at least 3 questions')
    .max(5, 'Quiz must have at most 5 questions'),
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid('questionId must be a valid UUID'),
        optionId: z.string().uuid('optionId must be a valid UUID'),
      }),
    )
    .min(1, 'At least one answer is required'),
});

export const registerViewerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  email: z.string().email('Invalid email address'),
  segment: z.string().max(100).optional(),
  source: z.string().max(200).optional(),
  campaign: z.string().max(200).optional(),
});

export const setSegmentAnglesSchema = z.object({
  segmentAngles: z.record(
    z.string().min(1).max(100),
    z.object({
      headline: z.string().min(1, 'Headline is required').max(500),
      promise: z.string().min(1, 'Promise is required').max(1000),
    }),
  ),
});

export const getLandingSchema = z.object({
  segment: z.string().max(100).optional(),
});

export type UpsertQuizInput = z.infer<typeof upsertQuizSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
export type RegisterViewerInput = z.infer<typeof registerViewerSchema>;
export type SetSegmentAnglesInput = z.infer<typeof setSegmentAnglesSchema>;
export type GetLandingInput = z.infer<typeof getLandingSchema>;

export const getStreamUrlSchema = z.object({
  viewerId: z.string().uuid('viewerId must be a valid UUID').optional(),
});

const salesPageVariantContentSchema = z.object({
  headline: z.string().min(1, 'Headline is required').max(500),
  body: z.string().min(1, 'Body is required').max(5000),
  ctaLabel: z.string().min(1, 'CTA label is required').max(200),
  ctaUrl: z.string().url('CTA URL must be a valid URL'),
});

export const setSalesPageConfigSchema = z.object({
  dropdown: salesPageVariantContentSchema,
  special: salesPageVariantContentSchema,
});

export const getSalesPageSchema = z.object({
  viewerId: z.string().uuid('viewerId must be a valid UUID').optional(),
});

export const scheduleViewerSchema = z
  .object({
    choice: z.nativeEnum(WatchChoice),
    scheduledAt: z.string().datetime().optional(),
    timezone: z.string().max(100).optional(),
  })
  .refine(
    (data) => data.choice !== WatchChoice.WATCH_LATER || !!data.scheduledAt,
    { message: 'scheduledAt is required when choice is WATCH_LATER', path: ['scheduledAt'] },
  );

export type GetStreamUrlInput = z.infer<typeof getStreamUrlSchema>;
export type ScheduleViewerInput = z.infer<typeof scheduleViewerSchema>;
export type SetSalesPageConfigInput = z.infer<typeof setSalesPageConfigSchema>;
export type GetSalesPageInput = z.infer<typeof getSalesPageSchema>;

export const listWebinarViewersSchema = paginationSchema;
export type ListWebinarViewersInput = z.infer<typeof listWebinarViewersSchema>;
