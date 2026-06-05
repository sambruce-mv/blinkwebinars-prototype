import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePostDto {
  @ApiPropertyOptional({ description: 'Post title' })
  title?: string;

  @ApiPropertyOptional({ description: 'Post content' })
  content?: string;

  @ApiPropertyOptional({ description: 'Post status', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'FLAGGED'] })
  status?: string;
}
