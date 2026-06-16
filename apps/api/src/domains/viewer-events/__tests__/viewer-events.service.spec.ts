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
    getViewerWatchData: jest.fn(),
    getFunnelEventCounts: jest.fn(),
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

  describe('getFunnelStats', () => {
    it('should return zero counts when there are no events', async () => {
      mockViewerEventsRepository.getFunnelEventCounts.mockResolvedValue([]);
      const result = await service.getFunnelStats('webinar-1');
      expect(result.webinarId).toBe('webinar-1');
      expect(result.steps).toHaveLength(6);
      result.steps.forEach((s) => expect(s.count).toBe(0));
      expect(result.email.sent).toBe(0);
    });

    it('should count distinct viewer+eventType combinations', async () => {
      mockViewerEventsRepository.getFunnelEventCounts.mockResolvedValue([
        { eventType: 'QUIZ_START', viewerId: 'v1' },
        { eventType: 'QUIZ_START', viewerId: 'v2' },
        { eventType: 'QUIZ_COMPLETE', viewerId: 'v1' },
        { eventType: 'REGISTER', viewerId: 'v1' },
        { eventType: 'EMAIL_SENT', viewerId: 'v1' },
        { eventType: 'EMAIL_DELIVERED', viewerId: 'v1' },
      ]);
      const result = await service.getFunnelStats('webinar-1');
      const quizStart = result.steps.find((s) => s.eventType === 'QUIZ_START')!;
      const quizComplete = result.steps.find((s) => s.eventType === 'QUIZ_COMPLETE')!;
      const register = result.steps.find((s) => s.eventType === 'REGISTER')!;
      expect(quizStart.count).toBe(2);
      expect(quizComplete.count).toBe(1);
      expect(register.count).toBe(1);
      expect(result.email.sent).toBe(1);
      expect(result.email.delivered).toBe(1);
    });

    it('should compute rateFromTop relative to QUIZ_START count', async () => {
      mockViewerEventsRepository.getFunnelEventCounts.mockResolvedValue([
        { eventType: 'QUIZ_START', viewerId: 'v1' },
        { eventType: 'QUIZ_START', viewerId: 'v2' },
        { eventType: 'QUIZ_START', viewerId: 'v3' },
        { eventType: 'QUIZ_START', viewerId: 'v4' },
        { eventType: 'REGISTER', viewerId: 'v1' },
        { eventType: 'REGISTER', viewerId: 'v2' },
      ]);
      const result = await service.getFunnelStats('webinar-1');
      const register = result.steps.find((s) => s.eventType === 'REGISTER')!;
      expect(register.rateFromTop).toBe(50);
    });

    it('should compute email delivery rate', async () => {
      mockViewerEventsRepository.getFunnelEventCounts.mockResolvedValue([
        { eventType: 'EMAIL_SENT', viewerId: 'v1' },
        { eventType: 'EMAIL_SENT', viewerId: 'v2' },
        { eventType: 'EMAIL_DELIVERED', viewerId: 'v1' },
      ]);
      const result = await service.getFunnelStats('webinar-1');
      expect(result.email.sent).toBe(2);
      expect(result.email.delivered).toBe(1);
      expect(result.email.deliveryRate).toBe(50);
    });
  });
});
