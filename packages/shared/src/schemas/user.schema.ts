import { z } from 'zod';
import { paginationSchema } from './common.schema';

export const listUsersSchema = paginationSchema.extend({
  search: z.string().trim().max(200).optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

export type ListUsersInput = z.infer<typeof listUsersSchema>;
