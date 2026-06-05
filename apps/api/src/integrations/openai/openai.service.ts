import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type { EmbeddingOptions } from './openai.interfaces';

const DEFAULT_EMBEDDING_MODEL = 'text-embedding-3-small';

@Injectable()
export class OpenaiService implements OnModuleInit {
  private readonly logger = new Logger(OpenaiService.name);
  private client: OpenAI | null = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('openai.apiKey');

    if (apiKey) {
      this.client = new OpenAI({ apiKey });
      this.logger.log('OpenAI client initialized');
    } else {
      this.logger.warn(
        'OpenAI API key not configured — OpenAI features will be unavailable',
      );
    }
  }

  get isAvailable(): boolean {
    return this.client !== null;
  }

  async createEmbedding(
    input: string,
    options?: EmbeddingOptions,
  ): Promise<number[]> {
    if (!this.client) {
      throw new Error('OpenAI client is not configured');
    }

    const response = await this.client.embeddings.create({
      model: options?.model ?? DEFAULT_EMBEDDING_MODEL,
      input,
      ...(options?.dimensions !== undefined && {
        dimensions: options.dimensions,
      }),
    });

    return response.data[0].embedding;
  }

  async createEmbeddings(
    input: string[],
    options?: EmbeddingOptions,
  ): Promise<number[][]> {
    if (!this.client) {
      throw new Error('OpenAI client is not configured');
    }

    const response = await this.client.embeddings.create({
      model: options?.model ?? DEFAULT_EMBEDDING_MODEL,
      input,
      ...(options?.dimensions !== undefined && {
        dimensions: options.dimensions,
      }),
    });

    return response.data.map((item) => item.embedding);
  }
}
