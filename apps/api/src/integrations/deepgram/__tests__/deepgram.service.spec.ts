import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DeepgramService } from '../deepgram.service';

const mockTranscribeUrl = jest.fn();
const mockTranscribeFile = jest.fn();
const mockListenLive = jest.fn();
const mockSpeakRequest = jest.fn();
const mockSpeakLive = jest.fn();

jest.mock('@deepgram/sdk', () => {
  return {
    __esModule: true,
    createClient: jest.fn().mockImplementation(() => ({
      listen: {
        prerecorded: {
          transcribeUrl: mockTranscribeUrl,
          transcribeFile: mockTranscribeFile,
        },
        live: mockListenLive,
      },
      speak: {
        request: mockSpeakRequest,
        live: mockSpeakLive,
      },
    })),
  };
});

describe('DeepgramService', () => {
  let service: DeepgramService;

  const createService = async (
    configOverrides: Record<string, unknown> = {},
  ) => {
    const defaultConfig: Record<string, unknown> = {
      'deepgram.apiKey': 'test-api-key-not-real',
      ...configOverrides,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeepgramService,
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

    service = module.get<DeepgramService>(DeepgramService);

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
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      expect(service.isAvailable).toBe(false);
    });
  });

  describe('transcribeUrl', () => {
    it('should call SDK with correct params and defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = { result: { results: {} } };
      mockTranscribeUrl.mockResolvedValue(mockResponse);

      const source = { url: 'https://example.com/audio.mp3' };
      const result = await service.transcribeUrl(source);

      expect(mockTranscribeUrl).toHaveBeenCalledWith(source, {
        model: 'nova-3',
        smart_format: true,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should allow overriding options', async () => {
      await createService();
      service.onModuleInit();

      mockTranscribeUrl.mockResolvedValue({});

      const source = { url: 'https://example.com/audio.mp3' };
      await service.transcribeUrl(source, {
        model: 'nova-2',
        language: 'es',
        smart_format: false,
      });

      expect(mockTranscribeUrl).toHaveBeenCalledWith(source, {
        model: 'nova-2',
        smart_format: false,
        language: 'es',
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      await expect(
        service.transcribeUrl({ url: 'https://example.com/audio.mp3' }),
      ).rejects.toThrow('Deepgram client is not configured');
    });
  });

  describe('transcribeFile', () => {
    it('should call SDK with correct params and defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = { result: { results: {} } };
      mockTranscribeFile.mockResolvedValue(mockResponse);

      const source = Buffer.from('audio-data');
      const result = await service.transcribeFile(source);

      expect(mockTranscribeFile).toHaveBeenCalledWith(source, {
        model: 'nova-3',
        smart_format: true,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should allow overriding options', async () => {
      await createService();
      service.onModuleInit();

      mockTranscribeFile.mockResolvedValue({});

      const source = Buffer.from('audio-data');
      await service.transcribeFile(source, {
        model: 'whisper-large',
        punctuate: true,
      });

      expect(mockTranscribeFile).toHaveBeenCalledWith(source, {
        model: 'whisper-large',
        smart_format: true,
        punctuate: true,
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      await expect(
        service.transcribeFile(Buffer.from('audio-data')),
      ).rejects.toThrow('Deepgram client is not configured');
    });
  });

  describe('speak', () => {
    it('should call SDK with correct params and defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockResponse = { getStream: jest.fn() };
      mockSpeakRequest.mockResolvedValue(mockResponse);

      const result = await service.speak('Hello world');

      expect(mockSpeakRequest).toHaveBeenCalledWith(
        { text: 'Hello world' },
        { model: 'aura-2-thalia-en' },
      );
      expect(result).toEqual(mockResponse);
    });

    it('should allow overriding options', async () => {
      await createService();
      service.onModuleInit();

      mockSpeakRequest.mockResolvedValue({});

      await service.speak('Hello world', {
        model: 'aura-2-zeus-en',
        encoding: 'linear16',
        sample_rate: 16000,
      });

      expect(mockSpeakRequest).toHaveBeenCalledWith(
        { text: 'Hello world' },
        {
          model: 'aura-2-zeus-en',
          encoding: 'linear16',
          sample_rate: 16000,
        },
      );
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      await expect(service.speak('Hello world')).rejects.toThrow(
        'Deepgram client is not configured',
      );
    });
  });

  describe('listenLive', () => {
    it('should return a live client with defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockLiveClient = { on: jest.fn(), send: jest.fn() };
      mockListenLive.mockReturnValue(mockLiveClient);

      const result = service.listenLive();

      expect(mockListenLive).toHaveBeenCalledWith({
        model: 'nova-3',
        smart_format: true,
      });
      expect(result).toEqual(mockLiveClient);
    });

    it('should allow overriding options', async () => {
      await createService();
      service.onModuleInit();

      mockListenLive.mockReturnValue({});

      service.listenLive({
        model: 'nova-2',
        encoding: 'linear16',
        sample_rate: 16000,
      });

      expect(mockListenLive).toHaveBeenCalledWith({
        model: 'nova-2',
        smart_format: true,
        encoding: 'linear16',
        sample_rate: 16000,
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      expect(() => service.listenLive()).toThrow(
        'Deepgram client is not configured',
      );
    });
  });

  describe('speakLive', () => {
    it('should return a live client with defaults', async () => {
      await createService();
      service.onModuleInit();

      const mockLiveClient = { on: jest.fn(), send: jest.fn() };
      mockSpeakLive.mockReturnValue(mockLiveClient);

      const result = service.speakLive();

      expect(mockSpeakLive).toHaveBeenCalledWith({
        model: 'aura-2-thalia-en',
      });
      expect(result).toEqual(mockLiveClient);
    });

    it('should allow overriding options', async () => {
      await createService();
      service.onModuleInit();

      mockSpeakLive.mockReturnValue({});

      service.speakLive({ model: 'aura-2-zeus-en', encoding: 'opus' });

      expect(mockSpeakLive).toHaveBeenCalledWith({
        model: 'aura-2-zeus-en',
        encoding: 'opus',
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'deepgram.apiKey': undefined });
      service.onModuleInit();

      expect(() => service.speakLive()).toThrow(
        'Deepgram client is not configured',
      );
    });
  });
});
