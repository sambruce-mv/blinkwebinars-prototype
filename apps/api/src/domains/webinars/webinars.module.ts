import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ViewerEventsModule } from '../viewer-events/viewer-events.module';
import { WebinarsController } from './controllers/webinars.controller';
import { WebinarsService } from './services/webinars.service';
import { WebinarsRepository } from './repositories/webinars.repository';

@Module({
  imports: [AuthModule, ViewerEventsModule],
  controllers: [WebinarsController],
  providers: [WebinarsService, WebinarsRepository],
  exports: [WebinarsService],
})
export class WebinarsModule {}
