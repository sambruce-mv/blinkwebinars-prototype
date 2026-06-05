import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
});

export const searchQuerySchema = z.object({
  query: z.string().min(1, 'Search query is required').max(500),
  topK: z.number().int().min(1).max(20).optional().default(5),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
