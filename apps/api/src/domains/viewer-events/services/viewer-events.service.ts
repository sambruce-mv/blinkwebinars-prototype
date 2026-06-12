import { Injectable, NotFoundException } from '@nestjs/common';
import { ViewerEventsRepository } from '../repositories/viewer-events.repository';
import { PrismaService } from '../../../prisma/prisma.service';
import type { RecordEventInput, QueryEventsInput } from '@mindvalley-ai-advanced/shared';
import { ViewerEventType, type Prisma } from '@mindvalley-ai-advanced/database';

@Injectable()
export class ViewerEventsService {
  constructor(
    private viewerEventsRepository: ViewerEventsRepository,
    private prisma: PrismaService,
  ) {}

  async record(input: RecordEventInput) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: input.webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }

    if (input.viewerId) {
      const viewer = await this.prisma.viewer.findUnique({ where: { id: input.viewerId } });
      if (!viewer) {
        throw new NotFoundException('Viewer not found');
      }
    }

    return this.viewerEventsRepository.create({
      webinarId: input.webinarId,
      viewerId: input.viewerId ?? null,
      eventType: input.eventType as ViewerEventType,
      payload: (input.payload ?? {}) as Prisma.InputJsonValue,
      occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(),
    });
  }

  async findMany(query: QueryEventsInput) {
    const [events, total] = await this.viewerEventsRepository.findMany({
      webinarId: query.webinarId,
      viewerId: query.viewerId,
      eventType: query.eventType as ViewerEventType | undefined,
      page: query.page,
      limit: query.limit,
    });
    return {
      events,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async getViewerTimeline(viewerId: string) {
    const { viewer, events } = await this.viewerEventsRepository.findViewerTimeline(viewerId);
    if (!viewer) {
      throw new NotFoundException('Viewer not found');
    }
    return { viewer, events };
  }

  async getViewerWatchData(webinarId: string, viewerId: string) {
    return this.viewerEventsRepository.getViewerWatchData(webinarId, viewerId);
  }
}
