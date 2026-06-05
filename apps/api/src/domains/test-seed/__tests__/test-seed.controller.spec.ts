import { Test, TestingModule } from '@nestjs/testing';
import { TestSeedController } from '../controllers/test-seed.controller';
import { TestSeedService } from '../services/test-seed.service';
import { ConfigService } from '@nestjs/config';

describe('TestSeedController', () => {
  let controller: TestSeedController;

  const mockTestSeedService = {
    seedUser: jest.fn(),
    seedPost: jest.fn(),
    cleanup: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TestSeedController],
      providers: [
        { provide: TestSeedService, useValue: mockTestSeedService },
        { provide: ConfigService, useValue: { get: jest.fn(() => 'test-api-key') } },
      ],
    }).compile();

    controller = module.get<TestSeedController>(TestSeedController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('seedUser', () => {
    it('should seed a user and return credentials', async () => {
      const result = {
        email: 'e2e-user-test123@mindvalley-test.com',
        password: 'E2eTestPass123!',
        userId: 'user-id-1',
        firebaseUid: 'firebase-uid-1',
      };
      mockTestSeedService.seedUser.mockResolvedValue(result);

      expect(
        await controller.seedUser({ testId: 'test123' }),
      ).toEqual(result);
      expect(mockTestSeedService.seedUser).toHaveBeenCalledWith({
        testId: 'test123',
      });
    });
  });

  describe('seedPost', () => {
    it('should seed a post and return it', async () => {
      const result = {
        id: 'post-id-1',
        title: 'Test Post',
        content: 'Test content',
        status: 'PUBLISHED',
        authorId: 'user-id-1',
      };
      mockTestSeedService.seedPost.mockResolvedValue(result);

      const input = {
        testId: 'test123',
        authorId: 'user-id-1',
        title: 'Test Post',
        content: 'Test content',
      };
      expect(await controller.seedPost(input)).toEqual(result);
      expect(mockTestSeedService.seedPost).toHaveBeenCalledWith(input);
    });
  });

  describe('cleanup', () => {
    it('should clean up test data', async () => {
      const result = { cleaned: true };
      mockTestSeedService.cleanup.mockResolvedValue(result);

      expect(
        await controller.cleanup({ testId: 'test123' }),
      ).toEqual(result);
      expect(mockTestSeedService.cleanup).toHaveBeenCalledWith({
        testId: 'test123',
      });
    });
  });
});
