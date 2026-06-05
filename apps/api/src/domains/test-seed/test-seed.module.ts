import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TestSeedController } from './controllers/test-seed.controller';
import { TestSeedService } from './services/test-seed.service';
import { TestSeedRepository } from './repositories/test-seed.repository';

@Module({
  imports: [AuthModule],
  controllers: [TestSeedController],
  providers: [TestSeedService, TestSeedRepository],
})
export class TestSeedModule {}
