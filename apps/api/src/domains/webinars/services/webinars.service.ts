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
  SegmentAngle,
} from '@mindvalley-ai-advanced/shared';
import { ViewerEventType } from '@mindvalley-ai-advanced/shared';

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

  async create(input: CreateWebinarInput, firebaseUid: string) {
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.webinarsRepository.create({ ...input, hostId: user.id });
  }

  async update(id: string, input: UpdateWebinarInput, firebaseUid: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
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

  async requestUploadUrl(id: string, input: RequestUploadUrlInput, firebaseUid: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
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

  async confirmUpload(id: string, input: ConfirmUploadInput, firebaseUid: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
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

  async publish(id: string, firebaseUid: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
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

  async setSegmentAngles(id: string, input: SetSegmentAnglesInput, firebaseUid: string) {
    const webinar = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { firebaseUid } });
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
