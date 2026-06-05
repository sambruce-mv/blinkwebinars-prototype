import type { SaveOptions } from '@google-cloud/storage';

export interface UploadFileOptions {
  bucket: string;
  destination: string;
  data: Buffer;
  contentType?: string;
  metadata?: Record<string, string>;
  saveOptions?: Omit<SaveOptions, 'contentType' | 'metadata'>;
}

export interface DeleteFileOptions {
  bucket: string;
  filePath: string;
}

export interface GetSignedUrlOptions {
  bucket: string;
  filePath: string;
  /** Expiration in milliseconds from now. Defaults to 15 minutes. */
  expiresIn?: number;
  action?: 'read' | 'write' | 'delete';
}

export interface FileExistsOptions {
  bucket: string;
  filePath: string;
}
