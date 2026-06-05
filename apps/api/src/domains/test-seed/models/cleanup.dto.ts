import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const cleanupSchema = z.object({
  testId: z.string().min(1),
});

export type CleanupInput = z.infer<typeof cleanupSchema>;

export class CleanupDto {
  @ApiProperty({ description: 'Unique test identifier to clean up' })
  testId: string;
}
