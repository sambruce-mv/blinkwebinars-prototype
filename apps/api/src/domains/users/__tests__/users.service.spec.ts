import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../users/services/users.service';
import { UsersRepository } from '../../users/repositories/users.repository';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;

  const mockUsersRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByFirebaseUid: jest.fn(),
    findViewersByUserId: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: mockUsersRepository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated result with meta', async () => {
      mockUsersRepository.findAll.mockResolvedValue([[{ id: '1' }], 1]);
      const result = await service.findAll(1, 20);
      expect(result.users).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.totalPages).toBe(1);
    });

    it('should pass search and role to repository', async () => {
      mockUsersRepository.findAll.mockResolvedValue([[], 0]);
      await service.findAll(1, 20, 'test@', 'ADMIN');
      expect(mockUsersRepository.findAll).toHaveBeenCalledWith(1, 20, 'test@', 'ADMIN');
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when user not found', async () => {
      mockUsersRepository.findById.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUserActivity', () => {
    it('should return mapped viewer sessions', async () => {
      const user = { id: 'u1', email: 'a@b.com' };
      mockUsersRepository.findById.mockResolvedValue(user);
      mockUsersRepository.findViewersByUserId.mockResolvedValue([
        {
          id: 'v1',
          webinarId: 'w1',
          webinar: { id: 'w1', title: 'Test', hostName: 'Host' },
          watchChoice: null,
          createdAt: new Date('2026-01-01'),
          _count: { events: 5 },
        },
      ]);
      const result = await service.getUserActivity('u1');
      expect(result.viewers).toHaveLength(1);
      expect(result.viewers[0].eventCount).toBe(5);
    });

    it('should throw NotFoundException when user not found', async () => {
      mockUsersRepository.findById.mockResolvedValue(null);
      await expect(service.getUserActivity('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
