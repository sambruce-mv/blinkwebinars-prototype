import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ViewerEventsService } from '../services/viewer-events.service';
import { ViewerEventsRepository } from '../repositories/viewer-events.repository';
import { PrismaService } from '../../../prisma/prisma.service';

describe('ViewerEventsService', () => {
  let service: ViewerEventsService;

  const mockEvent = {
    id: 'event-1',
    webinarId: 'webinar-1',
    viewerId: 'viewer-1',
    eventType: 'PLAY',
    payload: {},
    occurredAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockViewerEventsRepository = {
    create: jest.fn(),
    findMany: jest.fn(),
    findViewerTimeline: jest.fn(),
  };

  const mockPrismaService = {
    webinar: { findUnique: jest.fn() },
    viewer: { findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ViewerEventsService,
        { provide: ViewerEventsRepository, useValue: mockViewerEventsRepository },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ViewerEventsService>(ViewerEventsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('record', () => {
    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(
        service.record({ webinarId: 'nonexistent', eventType: 'PLAY' as any }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when viewerId given but viewer not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue({ id: 'webinar-1' });
      mockPrismaService.viewer.findUnique.mockResolvedValue(null);
      await expect(
        service.record({ webinarId: 'webinar-1', viewerId: 'bad-viewer', eventType: 'PLAY' as any }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create event for valid input', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue({ id: 'webinar-1' });
      mockPrismaService.viewer.findUnique.mockResolvedValue({ id: 'viewer-1' });
      mockViewerEventsRepository.create.mockResolvedValue(mockEvent);
      const result = await service.record({
        webinarId: 'webinar-1',
        viewerId: 'viewer-1',
        eventType: 'PLAY' as any,
      });
      expect(result).toEqual(mockEvent);
    });
  });

  describe('getViewerTimeline', () => {
    it('should throw NotFoundException when viewer not found', async () => {
      mockViewerEventsRepository.findViewerTimeline.mockResolvedValue({
        viewer: null,
        events: [],
      });
      await expect(service.getViewerTimeline('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
