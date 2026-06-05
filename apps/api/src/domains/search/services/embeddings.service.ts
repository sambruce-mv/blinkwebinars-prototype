import { Injectable, Logger } from '@nestjs/common';
import { OpenaiService } from '../../../integrations/openai/openai.service';

@Injectable()
export class EmbeddingsService {
  private readonly logger = new Logger(EmbeddingsService.name);

  constructor(private openaiService: OpenaiService) {}

  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.openaiService.isAvailable) {
      this.logger.warn('OpenAI API key not configured, returning mock embedding');
      return new Array(1536).fill(0).map(() => Math.random());
    }

    return this.openaiService.createEmbedding(text);
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (!this.openaiService.isAvailable) {
      this.logger.warn('OpenAI API key not configured, returning mock embeddings');
      return texts.map(() => new Array(1536).fill(0).map(() => Math.random()));
    }

    return this.openaiService.createEmbeddings(texts);
  }
}
