import { ApiProperty } from '@nestjs/swagger';

export class ConfirmUploadDto {
  @ApiProperty({ description: 'GCS object path returned from the upload URL request' })
  gcsPath: string;

  @ApiProperty({ description: 'Video duration in seconds' })
  duration: number;
}
