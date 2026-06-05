import type { Document } from '../types/document';
import type { User } from '../types/user';

export interface DocumentResponseDto extends Document {
  uploadedBy?: Pick<User, 'id' | 'displayName'>;
}

export interface SearchResultDto {
  documentId: string;
  title: string;
  content: string;
  score: number;
}

export interface SearchResponseDto {
  results: SearchResultDto[];
  query: string;
}
