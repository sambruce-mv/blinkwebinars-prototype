import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';
import { ViewersRepository } from '../repositories/viewers.repository';
import type { RegisterViewerInput, ScheduleViewerInput } from '@mindvalley-ai-advanced/shared';
import { ViewerEventType, WatchChoice } from '@mindvalley-ai-advanced/shared';

@Injectable()
export class ViewersService {
  constructor(
    private viewersRepository: ViewersRepository,
    private prisma: PrismaService,
    private viewerEventsService: ViewerEventsService,
  ) {}

  async register(webinarId: string, input: RegisterViewerInput) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }

    const existing = await this.viewersRepository.findByEmailAndWebinar(input.email, webinarId);
    if (existing) {
      return { viewer: existing };
    }

    const viewer = await this.viewersRepository.create({
      email: input.email,
      name: input.name,
      segment: input.segment ?? null,
      webinarId,
    });

    await this.viewerEventsService.record({
      webinarId,
      viewerId: viewer.id,
      eventType: ViewerEventType.REGISTER,
      payload: { name: input.name, email: input.email, segment: input.segment ?? null },
    });

    if (input.source) {
      await this.viewerEventsService.record({
        webinarId,
        viewerId: viewer.id,
        eventType: ViewerEventType.SOURCE_ATTRIBUTED,
        payload: { source: input.source, campaign: input.campaign ?? null },
      });
    }

    return { viewer };
  }

  async findManyByWebinar(webinarId: string, page: number, limit: number) {
    const webinar = await this.prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }
    const [viewers, total] = await this.viewersRepository.findManyByWebinar(webinarId, page, limit);
    return {
      viewers,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async schedule(webinarId: string, viewerId: string, input: ScheduleViewerInput) {
    const viewer = await this.viewersRepository.findById(viewerId);
    if (!viewer || viewer.webinarId !== webinarId) {
      throw new NotFoundException('Viewer not found for this webinar');
    }

    const isWatchLater = input.choice === WatchChoice.WATCH_LATER;
    const scheduledAt = isWatchLater && input.scheduledAt ? new Date(input.scheduledAt) : null;

    const updated = await this.viewersRepository.updateSchedule(viewerId, {
      watchChoice: input.choice,
      ...(scheduledAt !== null && { scheduledAt }),
      ...(input.timezone && { timezone: input.timezone }),
    });

    await this.viewerEventsService.record({
      webinarId,
      viewerId,
      eventType: ViewerEventType.WATCH_CHOICE,
      payload: { choice: input.choice },
    });

    if (isWatchLater && scheduledAt) {
      await this.viewerEventsService.record({
        webinarId,
        viewerId,
        eventType: ViewerEventType.SCHEDULED_AT,
        payload: {
          scheduledAt: scheduledAt.toISOString(),
          timezone: input.timezone ?? null,
        },
      });
    }

    return { viewer: updated };
  }
}
