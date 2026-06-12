import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWebinarDto {
  @ApiProperty({ description: 'Webinar title' })
  title: string;

  @ApiPropertyOptional({ description: 'Webinar description' })
  description?: string;

  @ApiProperty({ description: 'Host display name' })
  hostName: string;
}
