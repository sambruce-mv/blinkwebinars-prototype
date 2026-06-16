import { Injectable, NotFoundException } from '@nestjs/common';
import { ViewerEventsRepository } from '../repositories/viewer-events.repository';
import { PrismaService } from '../../../prisma/prisma.service';
import type { RecordEventInput, QueryEventsInput, FunnelStats } from '@mindvalley-ai-advanced/shared';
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

  async getFunnelStats(webinarId: string): Promise<FunnelStats> {
    const rows = await this.viewerEventsRepository.getFunnelEventCounts(webinarId);

    const countByType: Partial<Record<ViewerEventType, number>> = {};
    for (const row of rows) {
      const key = row.eventType;
      countByType[key] = (countByType[key] ?? 0) + 1;
    }

    const get = (type: ViewerEventType) => countByType[type] ?? 0;

    const stepDefs: Array<{ label: string; eventType: ViewerEventType }> = [
      { label: 'Quiz started', eventType: ViewerEventType.QUIZ_START },
      { label: 'Quiz completed', eventType: ViewerEventType.QUIZ_COMPLETE },
      { label: 'Registered', eventType: ViewerEventType.REGISTER },
      { label: 'Showed up', eventType: ViewerEventType.SHOWED_UP },
      { label: 'Watched to completion', eventType: ViewerEventType.COMPLETE },
      { label: 'CTA clicked', eventType: ViewerEventType.CTA_CLICK },
    ];

    const topCount = get(ViewerEventType.QUIZ_START);
    const steps = stepDefs.map((def, idx) => {
      const count = get(def.eventType);
      const prevCount = idx === 0 ? count : get(stepDefs[idx - 1].eventType);
      return {
        label: def.label,
        eventType: def.eventType,
        count,
        rateFromTop: topCount > 0 ? Math.round((count / topCount) * 100) : 0,
        rateFromPrev: prevCount > 0 ? Math.round((count / prevCount) * 100) : 0,
      };
    });

    const sent = get(ViewerEventType.EMAIL_SENT);
    const delivered = get(ViewerEventType.EMAIL_DELIVERED);
    const opened = get(ViewerEventType.EMAIL_OPEN);
    const clicked = get(ViewerEventType.EMAIL_CLICK);

    return {
      webinarId,
      steps,
      email: {
        sent,
        delivered,
        opened,
        clicked,
        deliveryRate: sent > 0 ? Math.round((delivered / sent) * 100) : 0,
        openRate: delivered > 0 ? Math.round((opened / delivered) * 100) : 0,
        clickRate: opened > 0 ? Math.round((clicked / opened) * 100) : 0,
      },
    };
  }
}
