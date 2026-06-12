import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateWebinarDto {
  @ApiPropertyOptional({ description: 'Webinar title' })
  title?: string;

  @ApiPropertyOptional({ description: 'Webinar description' })
  description?: string;

  @ApiPropertyOptional({ description: 'Host display name' })
  hostName?: string;
}
