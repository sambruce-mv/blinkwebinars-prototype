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
}
