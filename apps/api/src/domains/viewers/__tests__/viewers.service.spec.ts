import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ViewersService } from '../services/viewers.service';
import { ViewersRepository } from '../repositories/viewers.repository';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { WatchChoice } from '@mindvalley-ai-advanced/shared';

describe('ViewersService', () => {
  let service: ViewersService;

  const mockWebinar = { id: 'webinar-1', title: 'Test Webinar', hostId: 'user-1' };

  const mockViewer = {
    id: 'viewer-1',
    email: 'test@example.com',
    name: 'Test User',
    segment: 'growth',
    webinarId: 'webinar-1',
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockViewersRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByEmailAndWebinar: jest.fn(),
    updateSchedule: jest.fn(),
    findManyByWebinar: jest.fn(),
  };

  const mockViewerEventsService = {
    record: jest.fn(),
  };

  const mockPrismaService = {
    webinar: { findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ViewersService,
        { provide: ViewersRepository, useValue: mockViewersRepository },
        { provide: ViewerEventsService, useValue: mockViewerEventsService },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ViewersService>(ViewersService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const input = { name: 'Test User', email: 'test@example.com', segment: 'growth' };

    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(service.register('nonexistent', input)).rejects.toThrow(NotFoundException);
    });

    it('should return existing viewer when already registered', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockViewersRepository.findByEmailAndWebinar.mockResolvedValue(mockViewer);
      const result = await service.register('webinar-1', input);
      expect(result).toEqual({ viewer: mockViewer });
      expect(mockViewersRepository.create).not.toHaveBeenCalled();
    });

    it('should create viewer and fire REGISTER event', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockViewersRepository.findByEmailAndWebinar.mockResolvedValue(null);
      mockViewersRepository.create.mockResolvedValue(mockViewer);
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.register('webinar-1', input);

      expect(result).toEqual({ viewer: mockViewer });
      expect(mockViewersRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ email: input.email, name: input.name, webinarId: 'webinar-1' }),
      );
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'REGISTER', viewerId: mockViewer.id }),
      );
    });

    it('should also fire SOURCE_ATTRIBUTED event when source is present', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockViewersRepository.findByEmailAndWebinar.mockResolvedValue(null);
      mockViewersRepository.create.mockResolvedValue(mockViewer);
      mockViewerEventsService.record.mockResolvedValue({});

      await service.register('webinar-1', { ...input, source: 'facebook', campaign: 'summer-2026' });

      expect(mockViewerEventsService.record).toHaveBeenCalledTimes(2);
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'SOURCE_ATTRIBUTED' }),
      );
    });

    it('should not fire SOURCE_ATTRIBUTED when no source', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockViewersRepository.findByEmailAndWebinar.mockResolvedValue(null);
      mockViewersRepository.create.mockResolvedValue(mockViewer);
      mockViewerEventsService.record.mockResolvedValue({});

      await service.register('webinar-1', input);

      expect(mockViewerEventsService.record).toHaveBeenCalledTimes(1);
    });
  });

  describe('schedule', () => {
    const watchNowInput = { choice: WatchChoice.WATCH_NOW };
    const watchLaterInput = {
      choice: WatchChoice.WATCH_LATER,
      scheduledAt: '2026-07-01T14:00:00.000Z',
      timezone: 'America/New_York',
    };
    const updatedViewer = { ...mockViewer, watchChoice: WatchChoice.WATCH_NOW, scheduledAt: null };

    it('should throw NotFoundException when viewer not found', async () => {
      mockViewersRepository.findById.mockResolvedValue(null);
      await expect(service.schedule('webinar-1', 'viewer-1', watchNowInput)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when viewer belongs to different webinar', async () => {
      mockViewersRepository.findById.mockResolvedValue({ ...mockViewer, webinarId: 'other-webinar' });
      await expect(service.schedule('webinar-1', 'viewer-1', watchNowInput)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should record WATCH_CHOICE event for watch now', async () => {
      mockViewersRepository.findById.mockResolvedValue(mockViewer);
      mockViewersRepository.updateSchedule.mockResolvedValue(updatedViewer);
      mockViewerEventsService.record.mockResolvedValue({});

      await service.schedule('webinar-1', 'viewer-1', watchNowInput);

      expect(mockViewerEventsService.record).toHaveBeenCalledTimes(1);
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'WATCH_CHOICE', payload: { choice: WatchChoice.WATCH_NOW } }),
      );
    });

    it('should record WATCH_CHOICE and SCHEDULED_AT events for watch later', async () => {
      mockViewersRepository.findById.mockResolvedValue(mockViewer);
      mockViewersRepository.updateSchedule.mockResolvedValue({
        ...mockViewer,
        watchChoice: WatchChoice.WATCH_LATER,
        scheduledAt: new Date('2026-07-01T14:00:00.000Z'),
        timezone: 'America/New_York',
      });
      mockViewerEventsService.record.mockResolvedValue({});

      await service.schedule('webinar-1', 'viewer-1', watchLaterInput);

      expect(mockViewerEventsService.record).toHaveBeenCalledTimes(2);
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'WATCH_CHOICE', payload: { choice: WatchChoice.WATCH_LATER } }),
      );
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: 'SCHEDULED_AT',
          payload: expect.objectContaining({ timezone: 'America/New_York' }),
        }),
      );
    });

    it('should return updated viewer', async () => {
      mockViewersRepository.findById.mockResolvedValue(mockViewer);
      mockViewersRepository.updateSchedule.mockResolvedValue(updatedViewer);
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.schedule('webinar-1', 'viewer-1', watchNowInput);
      expect(result).toEqual({ viewer: updatedViewer });
    });
  });

  describe('findManyByWebinar', () => {
    const summary = {
      id: 'viewer-1',
      email: 'test@example.com',
      name: 'Test User',
      segment: 'growth',
      watchChoice: null,
      createdAt: new Date(),
    };

    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(service.findManyByWebinar('nonexistent', 1, 20)).rejects.toThrow(NotFoundException);
    });

    it('should return paginated viewers with meta', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockViewersRepository.findManyByWebinar.mockResolvedValue([[summary], 1]);

      const result = await service.findManyByWebinar('webinar-1', 1, 20);

      expect(result.viewers).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.totalPages).toBe(1);
      expect(mockViewersRepository.findManyByWebinar).toHaveBeenCalledWith('webinar-1', 1, 20);
    });
  });
});
