import { Controller, Post, Body, UseGuards, UsePipes } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TestSeedService } from '../services/test-seed.service';
import { TestSeedGuard } from '../../../common/guards/test-seed.guard';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { TEST_SEED_ROUTES } from '../routes/test-seed.routes';
import { SeedUserDto, seedUserSchema } from '../models/seed-user.dto';
import { SeedPostDto, seedPostSchema } from '../models/seed-post.dto';
import { CleanupDto, cleanupSchema } from '../models/cleanup.dto';

@ApiTags('Test Seed')
@Controller()
@UseGuards(TestSeedGuard)
export class TestSeedController {
  constructor(private readonly testSeedService: TestSeedService) {}

  @Post(TEST_SEED_ROUTES.SEED_USER)
  @UsePipes(new ZodValidationPipe(seedUserSchema))
  async seedUser(@Body() seedUserDto: SeedUserDto) {
    return this.testSeedService.seedUser(seedUserDto);
  }

  @Post(TEST_SEED_ROUTES.SEED_POST)
  @UsePipes(new ZodValidationPipe(seedPostSchema))
  async seedPost(@Body() seedPostDto: SeedPostDto) {
    return this.testSeedService.seedPost(seedPostDto);
  }

  @Post(TEST_SEED_ROUTES.CLEANUP)
  @UsePipes(new ZodValidationPipe(cleanupSchema))
  async cleanup(@Body() cleanupDto: CleanupDto) {
    return this.testSeedService.cleanup(cleanupDto);
  }
}
