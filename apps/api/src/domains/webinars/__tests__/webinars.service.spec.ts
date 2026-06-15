import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { WebinarsService } from '../services/webinars.service';
import { WebinarsRepository } from '../repositories/webinars.repository';
import { GcsService } from '../../../integrations/gcs/gcs.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';

describe('WebinarsService', () => {
  let service: WebinarsService;

  const mockWebinar = {
    id: 'webinar-1',
    title: 'Test Webinar',
    description: null,
    hostName: 'Test Host',
    videoUrl: null,
    duration: null,
    status: 'DRAFT',
    hostId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 'user-1',
    email: 'host@test.com',
    role: 'USER',
    firebaseUid: 'firebase-uid-1',
  };

  const mockWebinarsRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockGcsService = {
    isAvailable: true,
    getSignedUrl: jest.fn(),
  };

  const mockPrismaService = {
    user: { findUnique: jest.fn() },
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test-bucket'),
  };

  const mockViewerEventsService = {
    record: jest.fn(),
    getViewerWatchData: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebinarsService,
        { provide: WebinarsRepository, useValue: mockWebinarsRepository },
        { provide: GcsService, useValue: mockGcsService },
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: ViewerEventsService, useValue: mockViewerEventsService },
      ],
    }).compile();

    service = module.get<WebinarsService>(WebinarsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should throw NotFoundException when webinar not found', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should return the webinar when found', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      const result = await service.findOne('webinar-1');
      expect(result).toEqual(mockWebinar);
    });
  });

  describe('create', () => {
    it('should throw NotFoundException when user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      await expect(
        service.create({ title: 'T', hostName: 'H' }, 'unknown-uid'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create webinar for authenticated user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockWebinarsRepository.create.mockResolvedValue(mockWebinar);
      const result = await service.create({ title: 'Test', hostName: 'Host' }, 'firebase-uid-1');
      expect(result).toEqual(mockWebinar);
      expect(mockWebinarsRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ hostId: mockUser.id }),
      );
    });
  });

  describe('update', () => {
    it('should throw ForbiddenException when user is not the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'other-user', role: 'USER' });
      await expect(
        service.update('webinar-1', { title: 'New' }, 'firebase-uid-2'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('publish', () => {
    it('should throw BadRequestException when webinar has no video', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: null });
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      await expect(service.publish('webinar-1', 'firebase-uid-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('unpublish', () => {
    it('should throw ForbiddenException when user is not the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, status: 'PUBLISHED' });
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'other', role: 'USER' });
      await expect(service.unpublish('webinar-1', 'other-uid')).rejects.toThrow(ForbiddenException);
    });

    it('should set status back to DRAFT for the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, status: 'PUBLISHED' });
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockWebinarsRepository.update.mockResolvedValue({ ...mockWebinar, status: 'DRAFT' });
      const result = await service.unpublish('webinar-1', 'user-1');
      expect(mockWebinarsRepository.update).toHaveBeenCalledWith('webinar-1', { status: 'DRAFT' });
      expect(result.status).toBe('DRAFT');
    });
  });

  describe('delete', () => {
    it('should throw ForbiddenException when user is not the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'other', role: 'USER' });
      await expect(service.delete('webinar-1', 'other-uid')).rejects.toThrow(ForbiddenException);
    });

    it('should delete the webinar for the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockWebinarsRepository.delete.mockResolvedValue(mockWebinar);
      await service.delete('webinar-1', 'user-1');
      expect(mockWebinarsRepository.delete).toHaveBeenCalledWith('webinar-1');
    });

    it('should allow ADMIN to delete any webinar', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'admin-user', role: 'ADMIN' });
      mockWebinarsRepository.delete.mockResolvedValue(mockWebinar);
      await service.delete('webinar-1', 'admin-user');
      expect(mockWebinarsRepository.delete).toHaveBeenCalledWith('webinar-1');
    });
  });

  describe('setSegmentAngles', () => {
    const angles = { growth: { headline: 'Unlock Growth', promise: 'Level up your life' } };

    it('should throw ForbiddenException when user is not the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'other', role: 'USER' });
      await expect(
        service.setSegmentAngles('webinar-1', { segmentAngles: angles }, 'other-uid'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should update segment angles for the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      const updated = { ...mockWebinar, segmentAngles: angles };
      mockWebinarsRepository.update.mockResolvedValue(updated);
      const result = await service.setSegmentAngles(
        'webinar-1',
        { segmentAngles: angles },
        'firebase-uid-1',
      );
      expect(result).toEqual(updated);
    });
  });

  describe('getLanding', () => {
    it('should return webinar with null landing when no segment provided', async () => {
      const webinarWithAngles = { ...mockWebinar, segmentAngles: { growth: { headline: 'H', promise: 'P' } } };
      mockWebinarsRepository.findById.mockResolvedValue(webinarWithAngles);
      const result = await service.getLanding('webinar-1', undefined);
      expect(result).toEqual({ webinar: webinarWithAngles, landing: null });
    });

    it('should return matching segment angle when found', async () => {
      const angle = { headline: 'Unlock Growth', promise: 'Level up your life' };
      const webinarWithAngles = { ...mockWebinar, segmentAngles: { growth: angle } };
      mockWebinarsRepository.findById.mockResolvedValue(webinarWithAngles);
      const result = await service.getLanding('webinar-1', 'growth');
      expect(result).toEqual({ webinar: webinarWithAngles, landing: angle });
    });

    it('should return null landing when segment tag not found in angles', async () => {
      const webinarWithAngles = { ...mockWebinar, segmentAngles: { growth: { headline: 'H', promise: 'P' } } };
      mockWebinarsRepository.findById.mockResolvedValue(webinarWithAngles);
      const result = await service.getLanding('webinar-1', 'unknown-tag');
      expect(result).toEqual({ webinar: webinarWithAngles, landing: null });
    });
  });

  describe('getStreamUrl', () => {
    it('should throw BadRequestException when webinar has no video', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: null });
      await expect(service.getStreamUrl('webinar-1')).rejects.toThrow(BadRequestException);
    });

    it('should return plain URL as-is when not a gs:// URL', async () => {
      const httpsUrl = 'https://storage.googleapis.com/bucket/video.mp4';
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: httpsUrl });
      const result = await service.getStreamUrl('webinar-1');
      expect(result).toEqual({ streamUrl: httpsUrl, expiresAt: null });
      expect(mockGcsService.getSignedUrl).not.toHaveBeenCalled();
    });

    it('should generate a signed URL for gs:// paths', async () => {
      const gcsUrl = 'gs://test-bucket/videos/webinar-1/video.mp4';
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: gcsUrl });
      mockGcsService.getSignedUrl.mockResolvedValue('https://signed-url.example.com');
      const result = await service.getStreamUrl('webinar-1');
      expect(result.streamUrl).toBe('https://signed-url.example.com');
      expect(result.expiresAt).toBeTruthy();
      expect(mockGcsService.getSignedUrl).toHaveBeenCalledWith(
        expect.objectContaining({ bucket: 'test-bucket', filePath: 'videos/webinar-1/video.mp4', action: 'read' }),
      );
    });

    it('should fire SHOWED_UP event when viewerId is provided', async () => {
      const httpsUrl = 'https://storage.googleapis.com/bucket/video.mp4';
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: httpsUrl });
      mockViewerEventsService.record.mockResolvedValue({});
      await service.getStreamUrl('webinar-1', 'viewer-1');
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'SHOWED_UP', viewerId: 'viewer-1' }),
      );
    });

    it('should not fire SHOWED_UP event when no viewerId provided', async () => {
      const httpsUrl = 'https://storage.googleapis.com/bucket/video.mp4';
      mockWebinarsRepository.findById.mockResolvedValue({ ...mockWebinar, videoUrl: httpsUrl });
      await service.getStreamUrl('webinar-1');
      expect(mockViewerEventsService.record).not.toHaveBeenCalled();
    });
  });

  describe('setSalesPageConfig', () => {
    const salesConfig = {
      dropdown: { headline: 'Full offer', body: 'You watched it all!', ctaLabel: 'Get it now', ctaUrl: 'https://blinklearn.com/offer' },
      special: { headline: 'Special offer', body: 'Catch the replay.', ctaLabel: 'Learn more', ctaUrl: 'https://blinklearn.com/special' },
    };

    it('should throw ForbiddenException when user is not the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, id: 'other', role: 'USER' });
      await expect(
        service.setSalesPageConfig('webinar-1', salesConfig, 'other-uid'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should save sales page config for the host', async () => {
      mockWebinarsRepository.findById.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      const updated = { ...mockWebinar, salesPageConfig: salesConfig };
      mockWebinarsRepository.update.mockResolvedValue(updated);
      const result = await service.setSalesPageConfig('webinar-1', salesConfig, 'firebase-uid-1');
      expect(result).toEqual(updated);
      expect(mockWebinarsRepository.update).toHaveBeenCalledWith(
        'webinar-1',
        expect.objectContaining({ salesPageConfig: salesConfig }),
      );
    });
  });

  describe('getSalesPage', () => {
    const salesConfig = {
      dropdown: { headline: 'Full offer', body: 'You watched it all!', ctaLabel: 'Get it now', ctaUrl: 'https://blinklearn.com/offer' },
      special: { headline: 'Special offer', body: 'Catch the replay.', ctaLabel: 'Learn more', ctaUrl: 'https://blinklearn.com/special' },
    };

    it('should return DROPDOWN variant when viewer watched >=80%', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        duration: 100,
        salesPageConfig: salesConfig,
      });
      mockViewerEventsService.getViewerWatchData.mockResolvedValue({
        maxProgressSecond: 85,
        hasCompleted: false,
        sourcePayload: null,
      });
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.getSalesPage('webinar-1', 'viewer-1');
      expect(result.variant).toBe('DROPDOWN');
      expect(result.watchDepthPct).toBe(85);
      expect(result.content.headline).toBe('Full offer');
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'VARIANT_SERVED', payload: expect.objectContaining({ variant: 'DROPDOWN' }) }),
      );
    });

    it('should return DROPDOWN when viewer has COMPLETE event', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        duration: 100,
        salesPageConfig: salesConfig,
      });
      mockViewerEventsService.getViewerWatchData.mockResolvedValue({
        maxProgressSecond: 50,
        hasCompleted: true,
        sourcePayload: null,
      });
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.getSalesPage('webinar-1', 'viewer-1');
      expect(result.variant).toBe('DROPDOWN');
      expect(result.watchDepthPct).toBe(100);
    });

    it('should return SPECIAL variant when viewer watched <80%', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        duration: 100,
        salesPageConfig: salesConfig,
      });
      mockViewerEventsService.getViewerWatchData.mockResolvedValue({
        maxProgressSecond: 40,
        hasCompleted: false,
        sourcePayload: null,
      });
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.getSalesPage('webinar-1', 'viewer-1');
      expect(result.variant).toBe('SPECIAL');
      expect(result.watchDepthPct).toBe(40);
      expect(result.content.headline).toBe('Special offer');
    });

    it('should return SPECIAL with 0% when no viewerId provided', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        salesPageConfig: salesConfig,
      });

      const result = await service.getSalesPage('webinar-1');
      expect(result.variant).toBe('SPECIAL');
      expect(result.watchDepthPct).toBe(0);
      expect(mockViewerEventsService.record).not.toHaveBeenCalled();
    });

    it('should append UTM params to CTA URL when sourcePayload present', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        duration: 100,
        salesPageConfig: salesConfig,
      });
      mockViewerEventsService.getViewerWatchData.mockResolvedValue({
        maxProgressSecond: 90,
        hasCompleted: false,
        sourcePayload: { source: 'email', campaign: 'summer2026' },
      });
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.getSalesPage('webinar-1', 'viewer-1');
      expect(result.content.ctaUrl).toContain('source=email');
      expect(result.content.ctaUrl).toContain('campaign=summer2026');
      expect(result.content.ctaUrl).toContain('variant=dropdown');
      expect(result.content.ctaUrl).toContain('viewer_id=viewer-1');
    });

    it('should use fallback content when no salesPageConfig set', async () => {
      mockWebinarsRepository.findById.mockResolvedValue({
        ...mockWebinar,
        salesPageConfig: null,
      });

      const result = await service.getSalesPage('webinar-1');
      expect(result.content.headline).toBeDefined();
      expect(result.content.ctaUrl).toContain('blinklearn.com');
    });
  });
});
