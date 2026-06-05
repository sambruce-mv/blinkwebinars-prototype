import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const seedPostSchema = z.object({
  testId: z.string().min(1),
  authorId: z.string().uuid(),
  title: z.string().min(1),
  content: z.string().min(1),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'FLAGGED']).optional().default('PUBLISHED'),
});

export type SeedPostInput = z.infer<typeof seedPostSchema>;

export class SeedPostDto {
  @ApiProperty({ description: 'Unique test identifier for isolation' })
  testId: string;

  @ApiProperty({ description: 'Author user ID' })
  authorId: string;

  @ApiProperty({ description: 'Post title' })
  title: string;

  @ApiProperty({ description: 'Post content' })
  content: string;

  @ApiProperty({
    description: 'Post status',
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'FLAGGED'],
    required: false,
    default: 'PUBLISHED',
  })
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'FLAGGED';
}
