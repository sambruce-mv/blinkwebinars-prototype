import { ApiProperty } from '@nestjs/swagger';
import { ViewerEventType } from '@mindvalley-ai-advanced/shared';

export class FunnelStepDto {
  @ApiProperty()
  label!: string;

  @ApiProperty({ enum: ViewerEventType })
  eventType!: ViewerEventType;

  @ApiProperty()
  count!: number;

  @ApiProperty({ description: 'Conversion rate vs step-1 (0–100)' })
  rateFromTop!: number;

  @ApiProperty({ description: 'Conversion rate vs previous step (0–100)' })
  rateFromPrev!: number;
}

export class EmailStatsDto {
  @ApiProperty()
  sent!: number;

  @ApiProperty()
  delivered!: number;

  @ApiProperty()
  opened!: number;

  @ApiProperty()
  clicked!: number;

  @ApiProperty()
  deliveryRate!: number;

  @ApiProperty()
  openRate!: number;

  @ApiProperty()
  clickRate!: number;
}

export class FunnelStatsDto {
  @ApiProperty()
  webinarId!: string;

  @ApiProperty({ type: [FunnelStepDto] })
  steps!: FunnelStepDto[];

  @ApiProperty({ type: EmailStatsDto })
  email!: EmailStatsDto;
}
