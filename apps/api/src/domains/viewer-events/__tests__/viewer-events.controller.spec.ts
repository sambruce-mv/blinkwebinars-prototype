import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ViewerEventsController } from '../controllers/viewer-events.controller';
import { ViewerEventsService } from '../services/viewer-events.service';
import { TokenService } from '../../auth/services/jwt.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('ViewerEventsController', () => {
  let controller: ViewerEventsController;

  const mockViewerEventsService = {
    record: jest.fn(),
    findMany: jest.fn(),
    getViewerTimeline: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ViewerEventsController],
      providers: [
        { provide: ViewerEventsService, useValue: mockViewerEventsService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<ViewerEventsController>(ViewerEventsController);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('record', () => {
    it('should delegate event recording to service', async () => {
      const dto = { webinarId: 'w1', eventType: 'PLAY' };
      const expected = { id: 'event-1', ...dto };
      mockViewerEventsService.record.mockResolvedValue(expected);
      const result = await controller.record(dto as any);
      expect(result).toEqual(expected);
      expect(mockViewerEventsService.record).toHaveBeenCalledWith(dto);
    });
  });
});
