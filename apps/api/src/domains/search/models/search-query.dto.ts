import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SearchQueryDto {
  @ApiProperty({ description: 'Search query text' })
  query: string;

  @ApiPropertyOptional({ description: 'Number of results to return', default: 5 })
  topK?: number;
}
