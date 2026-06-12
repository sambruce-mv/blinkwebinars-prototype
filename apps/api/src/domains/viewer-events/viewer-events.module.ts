import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ViewerEventsController } from './controllers/viewer-events.controller';
import { ViewerEventsService } from './services/viewer-events.service';
import { ViewerEventsRepository } from './repositories/viewer-events.repository';

@Module({
  imports: [AuthModule],
  controllers: [ViewerEventsController],
  providers: [ViewerEventsService, ViewerEventsRepository],
  exports: [ViewerEventsService],
})
export class ViewerEventsModule {}
