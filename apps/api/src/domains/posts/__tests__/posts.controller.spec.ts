import { Test, TestingModule } from '@nestjs/testing';
import { PostsController } from '../../posts/controllers/posts.controller';
import { PostsService } from '../../posts/services/posts.service';
import { TokenService } from '../../auth/services/jwt.service';
import { ConfigService } from '@nestjs/config';

describe('PostsController', () => {
  let controller: PostsController;

  const mockPostsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        { provide: PostsService, useValue: mockPostsService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    controller = module.get<PostsController>(PostsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated posts', async () => {
      const result = { posts: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      mockPostsService.findAll.mockResolvedValue(result);

      expect(await controller.findAll({ page: 1, limit: 20 })).toEqual(result);
    });
  });
});
