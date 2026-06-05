export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
}

export interface Document {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  status: DocumentStatus;
  pineconeIds: string[];
  uploadedById: string;
  createdAt: Date;
  updatedAt: Date;
}
