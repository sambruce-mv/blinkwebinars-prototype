import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { GcsService } from '../gcs.service';

const mockSave = jest.fn();
const mockDelete = jest.fn();
const mockGetSignedUrl = jest.fn();
const mockExists = jest.fn();

jest.mock('@google-cloud/storage', () => {
  return {
    Storage: jest.fn().mockImplementation(() => ({
      bucket: jest.fn().mockReturnValue({
        file: jest.fn().mockReturnValue({
          save: mockSave,
          delete: mockDelete,
          getSignedUrl: mockGetSignedUrl,
          exists: mockExists,
        }),
      }),
    })),
  };
});

describe('GcsService', () => {
  let service: GcsService;

  const createService = async (configOverrides: Record<string, unknown> = {}) => {
    const defaultConfig: Record<string, unknown> = {
      'gcp.projectId': 'test-project-id',
      'gcp.serviceAccountEmail': 'test@test.iam.gserviceaccount.com',
      'gcp.privateKey': 'test-private-key-not-real',
      ...configOverrides,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GcsService,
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

    service = module.get<GcsService>(GcsService);

    return { service };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize client with service account credentials when all config present', async () => {
      await createService();
      service.onModuleInit();

      expect(service.isAvailable).toBe(true);
    });

    it('should initialize client with ADC when only projectId is present', async () => {
      await createService({
        'gcp.serviceAccountEmail': undefined,
        'gcp.privateKey': undefined,
      });
      service.onModuleInit();

      expect(service.isAvailable).toBe(true);
    });

    it('should not initialize client when projectId is missing', async () => {
      await createService({ 'gcp.projectId': undefined });
      service.onModuleInit();

      expect(service.isAvailable).toBe(false);
    });
  });

  describe('uploadFile', () => {
    it('should upload file and return gs:// URI', async () => {
      await createService();
      service.onModuleInit();

      mockSave.mockResolvedValue(undefined);

      const result = await service.uploadFile({
        bucket: 'my-bucket',
        destination: 'uploads/file.pdf',
        data: Buffer.from('test content'),
        contentType: 'application/pdf',
      });

      expect(mockSave).toHaveBeenCalledWith(Buffer.from('test content'), {
        contentType: 'application/pdf',
        metadata: undefined,
      });
      expect(result).toBe('gs://my-bucket/uploads/file.pdf');
    });

    it('should pass custom metadata when provided', async () => {
      await createService();
      service.onModuleInit();

      mockSave.mockResolvedValue(undefined);

      await service.uploadFile({
        bucket: 'my-bucket',
        destination: 'uploads/file.pdf',
        data: Buffer.from('test'),
        metadata: { uploadedBy: 'user-123' },
      });

      expect(mockSave).toHaveBeenCalledWith(Buffer.from('test'), {
        contentType: undefined,
        metadata: { metadata: { uploadedBy: 'user-123' } },
      });
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'gcp.projectId': undefined });
      service.onModuleInit();

      await expect(
        service.uploadFile({
          bucket: 'my-bucket',
          destination: 'file.pdf',
          data: Buffer.from('test'),
        }),
      ).rejects.toThrow('Google Cloud Storage client is not configured');
    });
  });

  describe('deleteFile', () => {
    it('should delete file from bucket', async () => {
      await createService();
      service.onModuleInit();

      mockDelete.mockResolvedValue(undefined);

      await service.deleteFile({
        bucket: 'my-bucket',
        filePath: 'uploads/file.pdf',
      });

      expect(mockDelete).toHaveBeenCalled();
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'gcp.projectId': undefined });
      service.onModuleInit();

      await expect(
        service.deleteFile({ bucket: 'my-bucket', filePath: 'file.pdf' }),
      ).rejects.toThrow('Google Cloud Storage client is not configured');
    });
  });

  describe('getSignedUrl', () => {
    it('should return signed URL with default options', async () => {
      await createService();
      service.onModuleInit();

      mockGetSignedUrl.mockResolvedValue(['https://storage.googleapis.com/signed-url']);

      const result = await service.getSignedUrl({
        bucket: 'my-bucket',
        filePath: 'uploads/file.pdf',
      });

      expect(mockGetSignedUrl).toHaveBeenCalledWith(
        expect.objectContaining({
          version: 'v4',
          action: 'read',
        }),
      );
      expect(result).toBe('https://storage.googleapis.com/signed-url');
    });

    it('should allow overriding action and expiration', async () => {
      await createService();
      service.onModuleInit();

      mockGetSignedUrl.mockResolvedValue(['https://storage.googleapis.com/signed-url']);

      await service.getSignedUrl({
        bucket: 'my-bucket',
        filePath: 'uploads/file.pdf',
        action: 'write',
        expiresIn: 60 * 60 * 1000,
      });

      expect(mockGetSignedUrl).toHaveBeenCalledWith(
        expect.objectContaining({
          version: 'v4',
          action: 'write',
        }),
      );
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'gcp.projectId': undefined });
      service.onModuleInit();

      await expect(
        service.getSignedUrl({ bucket: 'my-bucket', filePath: 'file.pdf' }),
      ).rejects.toThrow('Google Cloud Storage client is not configured');
    });
  });

  describe('fileExists', () => {
    it('should return true when file exists', async () => {
      await createService();
      service.onModuleInit();

      mockExists.mockResolvedValue([true]);

      const result = await service.fileExists({
        bucket: 'my-bucket',
        filePath: 'uploads/file.pdf',
      });

      expect(result).toBe(true);
    });

    it('should return false when file does not exist', async () => {
      await createService();
      service.onModuleInit();

      mockExists.mockResolvedValue([false]);

      const result = await service.fileExists({
        bucket: 'my-bucket',
        filePath: 'uploads/nonexistent.pdf',
      });

      expect(result).toBe(false);
    });

    it('should throw when client is not configured', async () => {
      await createService({ 'gcp.projectId': undefined });
      service.onModuleInit();

      await expect(
        service.fileExists({ bucket: 'my-bucket', filePath: 'file.pdf' }),
      ).rejects.toThrow('Google Cloud Storage client is not configured');
    });
  });
});
