import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';
import { QuizRepository } from '../repositories/quiz.repository';
import type { UpsertQuizInput, SubmitQuizInput } from '@mindvalley-ai-advanced/shared';
import { ViewerEventType } from '@mindvalley-ai-advanced/shared';

@Injectable()
export class QuizService {
  constructor(
    private quizRepository: QuizRepository,
    private prisma: PrismaService,
    private viewerEventsService: ViewerEventsService,
  ) {}

  async getQuiz(webinarId: string) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }
    const questions = await this.quizRepository.findByWebinarId(webinarId);
    return { questions };
  }

  async upsertQuiz(webinarId: string, input: UpsertQuizInput, firebaseUid: string) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('Only the webinar host or an admin can manage the quiz');
    }

    const questions = await this.quizRepository.replaceAll(webinarId, input.questions);
    return { questions };
  }

  async submitQuiz(webinarId: string, input: SubmitQuizInput) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }

    const allQuestions = await this.quizRepository.findByWebinarId(webinarId);
    if (allQuestions.length === 0) {
      throw new BadRequestException('This webinar has no quiz');
    }

    const optionMap = new Map<string, { segmentTag: string; displayOrder: number; questionId: string }>();
    for (const q of allQuestions) {
      for (const o of q.options) {
        optionMap.set(o.id, {
          segmentTag: o.segmentTag,
          displayOrder: o.displayOrder,
          questionId: q.id,
        });
      }
    }

    for (const answer of input.answers) {
      const option = optionMap.get(answer.optionId);
      if (!option) {
        throw new BadRequestException(`Option ${answer.optionId} not found in this quiz`);
      }
      if (option.questionId !== answer.questionId) {
        throw new BadRequestException(
          `Option ${answer.optionId} does not belong to question ${answer.questionId}`,
        );
      }
    }

    const segment = this.assignSegment(input.answers, optionMap);

    await Promise.all([
      this.viewerEventsService.record({
        webinarId,
        eventType: ViewerEventType.SEGMENT_ASSIGNED,
        payload: { segment },
      }),
      this.viewerEventsService.record({
        webinarId,
        eventType: ViewerEventType.QUIZ_COMPLETE,
        payload: { segment, answerCount: input.answers.length },
      }),
    ]);

    return { segment };
  }

  private assignSegment(
    answers: SubmitQuizInput['answers'],
    optionMap: Map<string, { segmentTag: string; displayOrder: number; questionId: string }>,
  ): string {
    const counts = new Map<string, { count: number; minDisplayOrder: number }>();

    for (const answer of answers) {
      const option = optionMap.get(answer.optionId);
      if (!option) continue;

      const existing = counts.get(option.segmentTag);
      if (existing) {
        existing.count += 1;
        existing.minDisplayOrder = Math.min(existing.minDisplayOrder, option.displayOrder);
      } else {
        counts.set(option.segmentTag, { count: 1, minDisplayOrder: option.displayOrder });
      }
    }

    let winnerTag = '';
    let winnerCount = -1;
    let winnerOrder = Infinity;

    for (const [tag, { count, minDisplayOrder }] of counts.entries()) {
      if (
        count > winnerCount ||
        (count === winnerCount && minDisplayOrder < winnerOrder)
      ) {
        winnerTag = tag;
        winnerCount = count;
        winnerOrder = minDisplayOrder;
      }
    }

    return winnerTag;
  }
}
