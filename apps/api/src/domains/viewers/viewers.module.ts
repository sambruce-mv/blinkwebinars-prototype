import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ViewerEventsModule } from '../viewer-events/viewer-events.module';
import { ViewersController } from './controllers/viewers.controller';
import { ViewersService } from './services/viewers.service';
import { ViewersRepository } from './repositories/viewers.repository';

@Module({
  imports: [AuthModule, ViewerEventsModule],
  controllers: [ViewersController],
  providers: [ViewersService, ViewersRepository],
  exports: [ViewersService],
})
export class ViewersModule {}
