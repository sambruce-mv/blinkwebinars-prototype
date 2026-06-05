import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AnthropicService } from '../anthropic.service';

const mockCreate = jest.fn();
const mockStream = jest.fn();

jest.mock('@anthropic-ai/sdk', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      messages: {
        create: mockCreate,
        stream: mockStream,
      },
    })),
  };
});

describe('AnthropicService', () => {
  let service: AnthropicService;
  let configService: ConfigService;

  const createService = async (configOverrides: Record<string, unknown> = {}) => {
    const defaultConfig: Record<string, unknown> = {
      'anthropic.apiKey': 'test-api-key-not-real',
      'anthropic.defaultModel': 'claude-sonnet-4-5-20250929',
      ...configOverrides,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnthropicService,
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

    service = module.get<AnthropicService>(AnthropicService);
    configService = module.get<ConfigService>(ConfigService);

    return { service, configService };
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
      await createService({ 'anthropic.apiKey': undefined });
      service.onModuleInit();

      expect(service.isAvailable).toBe(false);
    });
  });

  describe('createMessage', () => {
    it('should call SDK with correct params and defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = { id: 'msg_123', content: [{ type: 'text', text: 'Hello' }] };
      mockCreate.mockResolvedValue(mockResponse);

      const result = await service.createMessage({
        messages: [{ role: 'user', content: 'Hi' }],
      });

      expect(mockCreate).toHaveBeenCalledWith({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        messages: [{ role: 'user', content: 'Hi' }],
        stream: false,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should allow overriding model, maxTokens, and optional params', async () => {
      await createService();
      service.onModuleInit();

      mockCreate.mockResolvedValue({});

      await service.createMessage({
        messages: [{ role: 'user', content: 'Hi' }],
        model: 'claude-opus-4-6',
        maxTokens: 4096,
        system: 'You are helpful.',
        temperature: 0.7,
        topP: 0.9,
        stopSequences: ['END'],
      });

      expect(mockCreate).toHaveBeenCalledWith({
        model: 'claude-opus-4-6',
        max_tokens: 4096,
        messages: [{ role: 'user', content: 'Hi' }],
        system: 'You are helpful.',
        temperature: 0.7,
        top_p: 0.9,
        stop_sequences: ['END'],
        stream: false,
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'anthropic.apiKey': undefined });
      service.onModuleInit();

      await expect(
        service.createMessage({ messages: [{ role: 'user', content: 'Hi' }] }),
      ).rejects.toThrow('Anthropic client is not configured');
    });
  });

  describe('createMessageStream', () => {
    it('should call SDK stream with correct params', async () => {
      await createService();
      service.onModuleInit();

      const mockStreamResponse = { on: jest.fn() };
      mockStream.mockReturnValue(mockStreamResponse);

      const result = service.createMessageStream({
        messages: [{ role: 'user', content: 'Hi' }],
        maxTokens: 2048,
      });

      expect(mockStream).toHaveBeenCalledWith({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 2048,
        messages: [{ role: 'user', content: 'Hi' }],
      });
      expect(result).toEqual(mockStreamResponse);
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'anthropic.apiKey': undefined });
      service.onModuleInit();

      expect(() =>
        service.createMessageStream({ messages: [{ role: 'user', content: 'Hi' }] }),
      ).toThrow('Anthropic client is not configured');
    });
  });
});
