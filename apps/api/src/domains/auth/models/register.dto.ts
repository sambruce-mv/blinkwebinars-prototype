import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'User email address' })
  email: string;

  @ApiProperty({ description: 'Password (min 8 characters)' })
  password: string;

  @ApiPropertyOptional({ description: 'Display name' })
  displayName?: string;
}
