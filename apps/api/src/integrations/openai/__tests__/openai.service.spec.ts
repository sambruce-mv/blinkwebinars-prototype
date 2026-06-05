import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OpenaiService } from '../openai.service';

const mockEmbeddingsCreate = jest.fn();

jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      embeddings: {
        create: mockEmbeddingsCreate,
      },
    })),
  };
});

describe('OpenaiService', () => {
  let service: OpenaiService;

  const createService = async (
    configOverrides: Record<string, unknown> = {},
  ) => {
    const defaultConfig: Record<string, unknown> = {
      'openai.apiKey': 'test-api-key-not-real',
      ...configOverrides,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpenaiService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: string) => {
              return defaultConfig[key] ?? defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<OpenaiService>(OpenaiService);

    return { service };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize client when API key is configured', async () => {
      await createService();
      service.onModuleInit();

      expect(service.isAvailable).toBe(true);
    });

    it('should not initialize client when API key is missing', async () => {
      await createService({ 'openai.apiKey': undefined });
      service.onModuleInit();

      expect(service.isAvailable).toBe(false);
    });
  });

  describe('createEmbedding', () => {
    it('should call SDK with correct params and defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = {
        data: [{ embedding: [0.1, 0.2, 0.3], index: 0 }],
      };
      mockEmbeddingsCreate.mockResolvedValue(mockResponse);

      const result = await service.createEmbedding('Hello world');

      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: 'text-embedding-3-small',
        input: 'Hello world',
      });
      expect(result).toEqual([0.1, 0.2, 0.3]);
    });

    it('should allow overriding model and dimensions', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = {
        data: [{ embedding: [0.4, 0.5], index: 0 }],
      };
      mockEmbeddingsCreate.mockResolvedValue(mockResponse);

      const result = await service.createEmbedding('Hello world', {
        model: 'text-embedding-3-large',
        dimensions: 256,
      });

      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: 'text-embedding-3-large',
        input: 'Hello world',
        dimensions: 256,
      });
      expect(result).toEqual([0.4, 0.5]);
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'openai.apiKey': undefined });
      service.onModuleInit();

      await expect(service.createEmbedding('Hello world')).rejects.toThrow(
        'OpenAI client is not configured',
      );
    });
  });

  describe('createEmbeddings', () => {
    it('should call SDK with array input and return array of vectors', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = {
        data: [
          { embedding: [0.1, 0.2], index: 0 },
          { embedding: [0.3, 0.4], index: 1 },
        ],
      };
      mockEmbeddingsCreate.mockResolvedValue(mockResponse);

      const result = await service.createEmbeddings(['Hello', 'World']);

      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: 'text-embedding-3-small',
        input: ['Hello', 'World'],
      });
      expect(result).toEqual([
        [0.1, 0.2],
        [0.3, 0.4],
      ]);
    });

    it('should allow overriding model and dimensions', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = {
        data: [{ embedding: [0.5], index: 0 }],
      };
      mockEmbeddingsCreate.mockResolvedValue(mockResponse);

      await service.createEmbeddings(['Hello'], {
        model: 'text-embedding-3-large',
        dimensions: 128,
      });

      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: 'text-embedding-3-large',
        input: ['Hello'],
        dimensions: 128,
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'openai.apiKey': undefined });
      service.onModuleInit();

      await expect(
        service.createEmbeddings(['Hello', 'World']),
      ).rejects.toThrow('OpenAI client is not configured');
    });
  });
});
