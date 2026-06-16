import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma, ViewerEventType } from '@mindvalley-ai-advanced/database';

@Injectable()
export class ViewerEventsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ViewerEventUncheckedCreateInput) {
    return this.prisma.viewerEvent.create({ data });
  }

  async findMany(params: {
    webinarId?: string;
    viewerId?: string;
    eventType?: ViewerEventType;
    page: number;
    limit: number;
  }) {
    const { webinarId, viewerId, eventType, page, limit } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.ViewerEventWhereInput = {
      ...(webinarId && { webinarId }),
      ...(viewerId && { viewerId }),
      ...(eventType && { eventType }),
    };

    const [events, total] = await Promise.all([
      this.prisma.viewerEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { occurredAt: 'asc' },
      }),
      this.prisma.viewerEvent.count({ where }),
    ]);

    return [events, total] as const;
  }

  async findViewerTimeline(viewerId: string) {
    const [viewer, events] = await Promise.all([
      this.prisma.viewer.findUnique({ where: { id: viewerId } }),
      this.prisma.viewerEvent.findMany({
        where: { viewerId },
        orderBy: { occurredAt: 'asc' },
      }),
    ]);
    return { viewer, events };
  }

  async getFunnelEventCounts(webinarId: string) {
    return this.prisma.viewerEvent.groupBy({
      by: ['eventType', 'viewerId'],
      where: { webinarId },
      _count: { _all: true },
    });
  }

  async getViewerWatchData(webinarId: string, viewerId: string) {
    const [progressEvents, completeEvent, sourceEvent] = await Promise.all([
      this.prisma.viewerEvent.findMany({
        where: { webinarId, viewerId, eventType: ViewerEventType.PROGRESS },
        select: { payload: true },
      }),
      this.prisma.viewerEvent.findFirst({
        where: { webinarId, viewerId, eventType: ViewerEventType.COMPLETE },
      }),
      this.prisma.viewerEvent.findFirst({
        where: { webinarId, viewerId, eventType: ViewerEventType.SOURCE_ATTRIBUTED },
        select: { payload: true },
      }),
    ]);

    const maxProgressSecond = progressEvents.reduce((max, event) => {
      const payload = event.payload as { second?: number };
      return Math.max(max, payload.second ?? 0);
    }, 0);

    return {
      maxProgressSecond,
      hasCompleted: !!completeEvent,
      sourcePayload: sourceEvent ? (sourceEvent.payload as Record<string, unknown>) : null,
    };
  }
}
