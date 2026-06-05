import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const seedUserSchema = z.object({
  testId: z.string().min(1),
  role: z.enum(['USER', 'ADMIN']).optional().default('USER'),
});

export type SeedUserInput = z.infer<typeof seedUserSchema>;

export class SeedUserDto {
  @ApiProperty({ description: 'Unique test identifier for isolation' })
  testId: string;

  @ApiProperty({ description: 'User role', enum: ['USER', 'ADMIN'], required: false, default: 'USER' })
  role?: 'USER' | 'ADMIN';
}
