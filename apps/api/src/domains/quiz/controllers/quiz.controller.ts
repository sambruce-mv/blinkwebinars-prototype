import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { QuizService } from '../services/quiz.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { upsertQuizSchema, submitQuizSchema } from '@mindvalley-ai-advanced/shared';
import { QUIZ_ROUTES } from '../routes/quiz.routes';
import { UpsertQuizDto } from '../models/upsert-quiz.dto';
import { SubmitQuizDto } from '../models/submit-quiz.dto';

@ApiTags('Quiz')
@Controller()
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get(QUIZ_ROUTES.BASE)
  async getQuiz(@Param('webinarId') webinarId: string) {
    return this.quizService.getQuiz(webinarId);
  }

  @Put(QUIZ_ROUTES.BASE)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async upsertQuiz(
    @Param('webinarId') webinarId: string,
    @Body(new ZodValidationPipe(upsertQuizSchema)) dto: UpsertQuizDto,
    @CurrentUser() user: { uid: string },
  ) {
    return this.quizService.upsertQuiz(webinarId, dto, user.uid);
  }

  @Post(QUIZ_ROUTES.SUBMIT)
  async submitQuiz(
    @Param('webinarId') webinarId: string,
    @Body(new ZodValidationPipe(submitQuizSchema)) dto: SubmitQuizDto,
  ) {
    return this.quizService.submitQuiz(webinarId, dto);
  }
}
