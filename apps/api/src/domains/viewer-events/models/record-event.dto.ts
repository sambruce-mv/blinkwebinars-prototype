import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ViewerEventType } from '@mindvalley-ai-advanced/shared';

export class RecordEventDto {
  @ApiProperty({ description: 'Webinar the event belongs to' })
  webinarId: string;

  @ApiPropertyOptional({ description: 'Viewer the event belongs to (omit for anonymous events)' })
  viewerId?: string;

  @ApiProperty({ description: 'Event type from the tracking taxonomy', enum: ViewerEventType })
  eventType: ViewerEventType;

  @ApiPropertyOptional({ description: 'Arbitrary event payload' })
  payload?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'ISO 8601 timestamp when the event occurred (defaults to now)' })
  occurredAt?: string;
}
