import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { WebinarsController } from '../controllers/webinars.controller';
import { WebinarsService } from '../services/webinars.service';
import { TokenService } from '../../auth/services/jwt.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('WebinarsController', () => {
  let controller: WebinarsController;

  const mockWebinarsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    requestUploadUrl: jest.fn(),
    confirmUpload: jest.fn(),
    publish: jest.fn(),
    setSegmentAngles: jest.fn(),
    getLanding: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebinarsController],
      providers: [
        { provide: WebinarsService, useValue: mockWebinarsService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<WebinarsController>(WebinarsController);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should delegate to service with pagination', async () => {
      const expected = { webinars: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } };
      mockWebinarsService.findAll.mockResolvedValue(expected);
      const result = await controller.findAll({ page: 1, limit: 10 });
      expect(result).toEqual(expected);
      expect(mockWebinarsService.findAll).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('findOne', () => {
    it('should delegate to service', async () => {
      const webinar = { id: 'w1', title: 'Test' };
      mockWebinarsService.findOne.mockResolvedValue(webinar);
      const result = await controller.findOne('w1');
      expect(result).toEqual(webinar);
    });
  });

  describe('getLanding', () => {
    it('should delegate to service with id and segment', async () => {
      const expected = { webinar: { id: 'w1' }, landing: { headline: 'H', promise: 'P' } };
      mockWebinarsService.getLanding.mockResolvedValue(expected);
      const result = await controller.getLanding('w1', { segment: 'growth' });
      expect(result).toEqual(expected);
      expect(mockWebinarsService.getLanding).toHaveBeenCalledWith('w1', 'growth');
    });
  });
});
