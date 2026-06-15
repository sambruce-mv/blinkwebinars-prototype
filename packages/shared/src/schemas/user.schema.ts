import { z } from 'zod';
import { paginationSchema } from './common.schema';

export const listUsersSchema = paginationSchema.extend({
  search: z.string().trim().max(200).optional(),
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']),
});

export type ListUsersInput = z.infer<typeof listUsersSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
