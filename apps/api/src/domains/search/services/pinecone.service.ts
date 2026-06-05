import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pinecone } from '@pinecone-database/pinecone';

@Injectable()
export class PineconeService implements OnModuleInit {
  private readonly logger = new Logger(PineconeService.name);
  private pinecone: Pinecone;
  private indexName: string;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('PINECONE_API_KEY');
    this.indexName = this.configService.get<string>('PINECONE_INDEX', 'mindvalley-ai-advanced');

    if (apiKey) {
      this.pinecone = new Pinecone({ apiKey });
      this.logger.log('Pinecone client initialized');
    } else {
      this.logger.warn('Pinecone API key not configured');
    }
  }

  async upsert(vectors: { id: string; values: number[]; metadata: Record<string, string | number | boolean | string[]> }[]) {
    if (!this.pinecone) {
      this.logger.warn('Pinecone not configured, skipping upsert');
      return;
    }

    const index = this.pinecone.index(this.indexName);
    await index.upsert(vectors);
  }

  async query(embedding: number[], topK: number = 5) {
    if (!this.pinecone) {
      this.logger.warn('Pinecone not configured, returning empty results');
      return [];
    }

    const index = this.pinecone.index(this.indexName);
    const results = await index.query({
      vector: embedding,
      topK,
      includeMetadata: true,
    });

    return results.matches || [];
  }

  async deleteByIds(ids: string[]) {
    if (!this.pinecone) return;
    const index = this.pinecone.index(this.indexName);
    await index.deleteMany(ids);
  }
}
