import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Storage } from '@google-cloud/storage';
import type {
  UploadFileOptions,
  DeleteFileOptions,
  GetSignedUrlOptions,
  FileExistsOptions,
} from './gcs.interfaces';

@Injectable()
export class GcsService implements OnModuleInit {
  private readonly logger = new Logger(GcsService.name);
  private client: Storage | null = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const projectId = this.configService.get<string>('gcp.projectId');
    const serviceAccountEmail = this.configService.get<string>(
      'gcp.serviceAccountEmail',
    );
    const privateKey = this.configService.get<string>('gcp.privateKey');

    if (projectId && serviceAccountEmail && privateKey) {
      this.client = new Storage({
        projectId,
        credentials: {
          client_email: serviceAccountEmail,
          private_key: privateKey,
        },
      });
      this.logger.log('Google Cloud Storage client initialized');
    } else if (projectId) {
      this.client = new Storage({ projectId });
      this.logger.log(
        'Google Cloud Storage client initialized with application default credentials',
      );
    } else {
      this.logger.warn(
        'GCP project ID not configured — Google Cloud Storage features will be unavailable',
      );
    }
  }

  get isAvailable(): boolean {
    return this.client !== null;
  }

  async uploadFile(options: UploadFileOptions): Promise<string> {
    if (!this.client) {
      throw new Error('Google Cloud Storage client is not configured');
    }

    const bucket = this.client.bucket(options.bucket);
    const file = bucket.file(options.destination);

    await file.save(options.data, {
      contentType: options.contentType,
      metadata: options.metadata ? { metadata: options.metadata } : undefined,
      ...options.saveOptions,
    });

    return `gs://${options.bucket}/${options.destination}`;
  }

  async deleteFile(options: DeleteFileOptions): Promise<void> {
    if (!this.client) {
      throw new Error('Google Cloud Storage client is not configured');
    }

    const bucket = this.client.bucket(options.bucket);
    const file = bucket.file(options.filePath);

    await file.delete();
  }

  async getSignedUrl(options: GetSignedUrlOptions): Promise<string> {
    if (!this.client) {
      throw new Error('Google Cloud Storage client is not configured');
    }

    const bucket = this.client.bucket(options.bucket);
    const file = bucket.file(options.filePath);
    const expiresIn = options.expiresIn ?? 15 * 60 * 1000;

    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: options.action ?? 'read',
      expires: Date.now() + expiresIn,
    });

    return url;
  }

  async fileExists(options: FileExistsOptions): Promise<boolean> {
    if (!this.client) {
      throw new Error('Google Cloud Storage client is not configured');
    }

    const bucket = this.client.bucket(options.bucket);
    const file = bucket.file(options.filePath);

    const [exists] = await file.exists();
    return exists;
  }
}
