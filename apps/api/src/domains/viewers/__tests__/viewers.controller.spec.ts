import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ViewersController } from '../controllers/viewers.controller';
import { ViewersService } from '../services/viewers.service';
import { TokenService } from '../../auth/services/jwt.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { WatchChoice } from '@mindvalley-ai-advanced/shared';

describe('ViewersController', () => {
  let controller: ViewersController;

  const mockViewersService = {
    register: jest.fn(),
    schedule: jest.fn(),
    findManyByWebinar: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ViewersController],
      providers: [
        { provide: ViewersService, useValue: mockViewersService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: PrismaService, useValue: { user: { findUnique: jest.fn() } } },
        Reflector,
      ],
    }).compile();

    controller = module.get<ViewersController>(ViewersController);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should delegate to service with webinarId and body', async () => {
      const dto = { name: 'Test User', email: 'test@example.com', segment: 'growth' };
      const expected = { viewer: { id: 'viewer-1', ...dto } };
      mockViewersService.register.mockResolvedValue(expected);
      const result = await controller.register('webinar-1', dto);
      expect(result).toEqual(expected);
      expect(mockViewersService.register).toHaveBeenCalledWith('webinar-1', dto);
    });
  });

  describe('schedule', () => {
    it('should delegate to service with webinarId, viewerId, and body', async () => {
      const dto = { choice: WatchChoice.WATCH_NOW };
      const expected = { viewer: { id: 'viewer-1', watchChoice: WatchChoice.WATCH_NOW } };
      mockViewersService.schedule.mockResolvedValue(expected);
      const result = await controller.schedule('webinar-1', 'viewer-1', dto);
      expect(result).toEqual(expected);
      expect(mockViewersService.schedule).toHaveBeenCalledWith('webinar-1', 'viewer-1', dto);
    });
  });

  describe('findMany', () => {
    it('should delegate to service with webinarId and pagination', async () => {
      const expected = { viewers: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      mockViewersService.findManyByWebinar.mockResolvedValue(expected);
      const result = await controller.findMany('webinar-1', { page: 1, limit: 20 });
      expect(result).toEqual(expected);
      expect(mockViewersService.findManyByWebinar).toHaveBeenCalledWith('webinar-1', 1, 20);
    });
  });
});
