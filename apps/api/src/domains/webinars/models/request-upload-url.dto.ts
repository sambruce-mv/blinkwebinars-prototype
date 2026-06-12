import { ApiProperty } from '@nestjs/swagger';

export class RequestUploadUrlDto {
  @ApiProperty({ description: 'Original file name including extension' })
  fileName: string;

  @ApiProperty({
    description: 'MIME type of the video file',
    enum: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-matroska'],
  })
  contentType: 'video/mp4' | 'video/webm' | 'video/ogg' | 'video/quicktime' | 'video/x-matroska';
}
