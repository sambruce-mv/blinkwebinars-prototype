import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebinarsRepository } from '../repositories/webinars.repository';
import { GcsService } from '../../../integrations/gcs/gcs.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';
import { Prisma } from '@mindvalley-ai-advanced/database';
import type {
  CreateWebinarInput,
  UpdateWebinarInput,
  RequestUploadUrlInput,
  ConfirmUploadInput,
  SetSegmentAnglesInput,
  SetSalesPageConfigInput,
  SegmentAngle,
  SalesPageConfig,
  SalesPageVariantContent,
} from '@mindvalley-ai-advanced/shared';
import { ViewerEventType, SalesPageVariant } from '@mindvalley-ai-advanced/shared';

@Injectable()
export class WebinarsService {
  constructor(
    private webinarsRepository: WebinarsRepository,
    private gcsService: GcsService,
    private prisma: PrismaService,
    private configService: ConfigService,
    private viewerEventsService: ViewerEventsService,
  ) {}

  async findAll(page: number, limit: number) {
    const [webinars, total] = await this.webinarsRepository.findAll(page, limit);
    return {
      webinars,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const webinar = await this.webinarsRepository.findById(id);
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }
    return webinar;
  }

  async create(input: CreateWebinarInput, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.webinarsRepository.create({ ...input, hostId: user.id });
  }

  async update(id: string, input: UpdateWebinarInput, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only edit your own webinars');
    }
    return this.webinarsRepository.update(id, {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.hostName !== undefined && { hostName: input.hostName }),
    });
  }

  async requestUploadUrl(id: string, input: RequestUploadUrlInput, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only upload video for your own webinars');
    }
    if (!this.gcsService.isAvailable) {
      throw new BadRequestException('Storage service is not configured');
    }

    const bucket = this.configService.get<string>('gcs.bucket');
    if (!bucket) {
      throw new BadRequestException('GCS bucket is not configured');
    }

    const ext = input.fileName.split('.').pop() ?? 'mp4';
    const gcsPath = `videos/${id}/${Date.now()}.${ext}`;
    const expiresInMs = 15 * 60 * 1000;

    const uploadUrl = await this.gcsService.getSignedUrl({
      bucket,
      filePath: gcsPath,
      action: 'write',
      expiresIn: expiresInMs,
    });

    return {
      uploadUrl,
      gcsPath,
      expiresAt: new Date(Date.now() + expiresInMs).toISOString(),
    };
  }

  async confirmUpload(id: string, input: ConfirmUploadInput, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only confirm upload for your own webinars');
    }

    const bucket = this.configService.get<string>('gcs.bucket');
    const videoUrl = bucket
      ? `gs://${bucket}/${input.gcsPath}`
      : input.gcsPath;

    return this.webinarsRepository.update(id, {
      videoUrl,
      duration: input.duration,
    });
  }

  async publish(id: string, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only publish your own webinars');
    }
    if (!webinar.videoUrl) {
      throw new BadRequestException('Cannot publish a webinar without a video');
    }
    return this.webinarsRepository.update(id, { status: 'PUBLISHED' });
  }

  async unpublish(id: string, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only unpublish your own webinars');
    }
    return this.webinarsRepository.update(id, { status: 'DRAFT' });
  }

  async delete(id: string, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own webinars');
    }
    return this.webinarsRepository.delete(id);
  }

  async setSegmentAngles(id: string, input: SetSegmentAnglesInput, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('Only the webinar host or an admin can set segment angles');
    }
    return this.webinarsRepository.update(id, {
      segmentAngles: input.segmentAngles as Prisma.InputJsonValue,
    });
  }

  async setSalesPageConfig(id: string, input: SetSalesPageConfigInput, userId: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (webinar.hostId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('Only the webinar host or an admin can set the sales page config');
    }
    return this.webinarsRepository.update(id, {
      salesPageConfig: input as Prisma.InputJsonValue,
    });
  }

  async getSalesPage(id: string, viewerId?: string) {
    const webinar = await this.findOne(id);
    const config = webinar.salesPageConfig as SalesPageConfig | null;

    let watchDepthPct = 0;
    let variant = SalesPageVariant.SPECIAL;
    let sourcePayload: Record<string, unknown> | null = null;

    if (viewerId) {
      const watchData = await this.viewerEventsService.getViewerWatchData(id, viewerId);
      sourcePayload = watchData.sourcePayload;

      if (watchData.hasCompleted) {
        watchDepthPct = 100;
      } else if (webinar.duration && webinar.duration > 0) {
        watchDepthPct = Math.min(
          100,
          Math.round((watchData.maxProgressSecond / webinar.duration) * 100),
        );
      }

      variant = watchDepthPct >= 80 ? SalesPageVariant.DROPDOWN : SalesPageVariant.SPECIAL;

      await this.viewerEventsService.record({
        webinarId: id,
        viewerId,
        eventType: ViewerEventType.VARIANT_SERVED,
        payload: { variant, watchDepthPct },
      });
    }

    const variantKey = variant === SalesPageVariant.DROPDOWN ? 'dropdown' : 'special';
    const baseContent: SalesPageVariantContent = config?.[variantKey] ?? {
      headline: 'Take your learning further',
      body: 'Discover more with BlinkLearn.',
      ctaLabel: 'Explore BlinkLearn',
      ctaUrl: 'https://www.blinklearn.com',
    };

    const ctaUrl = this.buildCtaUrl(baseContent.ctaUrl, {
      source: typeof sourcePayload?.source === 'string' ? sourcePayload.source : undefined,
      campaign: typeof sourcePayload?.campaign === 'string' ? sourcePayload.campaign : undefined,
      variant: variantKey,
      viewer_id: viewerId,
    });

    return { variant, watchDepthPct, content: { ...baseContent, ctaUrl } };
  }

  private buildCtaUrl(
    base: string,
    params: Record<string, string | undefined>,
  ): string {
    try {
      const url = new URL(base);
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, value);
        }
      }
      return url.toString();
    } catch {
      return base;
    }
  }

  async getFunnelStats(id: string) {
    const webinar = await this.webinarsRepository.findById(id);
    if (!webinar) {
      throw new NotFoundException('Webinar not found');
    }
    return this.viewerEventsService.getFunnelStats(id);
  }

  async getLanding(id: string, segment?: string) {
    const webinar = await this.findOne(id);
    const angles = webinar.segmentAngles as Record<string, SegmentAngle> | null;
    const landing = segment && angles ? (angles[segment] ?? null) : null;
    return { webinar, landing };
  }

  async getStreamUrl(id: string, viewerId?: string) {
    const webinar = await this.findOne(id);
    if (!webinar.videoUrl) {
      throw new BadRequestException('This webinar has no video uploaded yet');
    }

    if (viewerId) {
      await this.viewerEventsService.record({
        webinarId: id,
        viewerId,
        eventType: ViewerEventType.SHOWED_UP,
        payload: {},
      });
    }

    if (webinar.videoUrl.startsWith('gs://')) {
      if (!this.gcsService.isAvailable) {
        throw new BadRequestException('Storage service is not configured');
      }
      const withoutScheme = webinar.videoUrl.slice(5);
      const slashIdx = withoutScheme.indexOf('/');
      const bucket = withoutScheme.slice(0, slashIdx);
      const filePath = withoutScheme.slice(slashIdx + 1);
      const expiresInMs = 60 * 60 * 1000;
      const streamUrl = await this.gcsService.getSignedUrl({
        bucket,
        filePath,
        action: 'read',
        expiresIn: expiresInMs,
      });
      return { streamUrl, expiresAt: new Date(Date.now() + expiresInMs).toISOString() };
    }

    return { streamUrl: webinar.videoUrl, expiresAt: null };
  }
}
