import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ViewerEventsModule } from '../viewer-events/viewer-events.module';
import { QuizController } from './controllers/quiz.controller';
import { QuizService } from './services/quiz.service';
import { QuizRepository } from './repositories/quiz.repository';

@Module({
  imports: [AuthModule, ViewerEventsModule],
  controllers: [QuizController],
  providers: [QuizService, QuizRepository],
  exports: [QuizService],
})
export class QuizModule {}
