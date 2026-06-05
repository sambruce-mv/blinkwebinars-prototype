import { Test, TestingModule } from '@nestjs/testing';
import { SearchController } from '../../search/controllers/search.controller';
import { SearchService } from '../../search/services/search.service';
import { TokenService } from '../../auth/services/jwt.service';
import { ConfigService } from '@nestjs/config';

describe('SearchController', () => {
  let controller: SearchController;

  const mockSearchService = {
    search: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SearchController],
      providers: [
        { provide: SearchService, useValue: mockSearchService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    controller = module.get<SearchController>(SearchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
