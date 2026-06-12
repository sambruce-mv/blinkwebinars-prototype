import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WatchChoice } from '@mindvalley-ai-advanced/shared';

export class ScheduleViewerDto {
  @ApiProperty({ enum: WatchChoice })
  choice!: WatchChoice;

  @ApiPropertyOptional({ description: 'ISO 8601 datetime (required when choice is WATCH_LATER)' })
  scheduledAt?: string;

  @ApiPropertyOptional({ description: 'IANA timezone string, e.g. America/New_York' })
  timezone?: string;
}
