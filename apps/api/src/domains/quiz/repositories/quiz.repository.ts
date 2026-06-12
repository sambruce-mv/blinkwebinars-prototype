import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import type { UpsertQuizInput } from '@mindvalley-ai-advanced/shared';

@Injectable()
export class QuizRepository {
  constructor(private prisma: PrismaService) {}

  async findByWebinarId(webinarId: string) {
    return this.prisma.quizQuestion.findMany({
      where: { webinarId },
      include: { options: { orderBy: { displayOrder: 'asc' } } },
      orderBy: { displayOrder: 'asc' },
    });
  }

  async replaceAll(webinarId: string, questions: UpsertQuizInput['questions']) {
    return this.prisma.$transaction(async (tx) => {
      await tx.quizQuestion.deleteMany({ where: { webinarId } });

      for (const q of questions) {
        await tx.quizQuestion.create({
          data: {
            webinarId,
            text: q.text,
            displayOrder: q.displayOrder,
            options: {
              create: q.options.map((o) => ({
                text: o.text,
                segmentTag: o.segmentTag,
                displayOrder: o.displayOrder,
              })),
            },
          },
        });
      }

      return tx.quizQuestion.findMany({
        where: { webinarId },
        include: { options: { orderBy: { displayOrder: 'asc' } } },
        orderBy: { displayOrder: 'asc' },
      });
    });
  }
}
