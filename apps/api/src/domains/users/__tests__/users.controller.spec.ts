import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../users/controllers/users.controller';
import { UsersService } from '../../users/services/users.service';
import { TokenService } from '../../auth/services/jwt.service';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../../prisma/prisma.service';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsersService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    getUserActivity: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const result = { users: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      mockUsersService.findAll.mockResolvedValue(result);

      expect(await controller.findAll({ page: 1, limit: 20 })).toEqual(result);
    });

    it('should pass search and role filters to service', async () => {
      const result = { users: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      mockUsersService.findAll.mockResolvedValue(result);

      await controller.findAll({ page: 1, limit: 20, search: 'test@', role: 'ADMIN' });
      expect(mockUsersService.findAll).toHaveBeenCalledWith(1, 20, 'test@', 'ADMIN');
    });
  });

  describe('getActivity', () => {
    it('should return user activity', async () => {
      const result = { viewers: [] };
      mockUsersService.getUserActivity.mockResolvedValue(result);

      expect(await controller.getActivity('user-id')).toEqual(result);
    });
  });
});
