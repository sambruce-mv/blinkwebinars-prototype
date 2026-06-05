import { Injectable, Logger } from '@nestjs/common';
import { EmbeddingsService } from './embeddings.service';
import { PineconeService } from './pinecone.service';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private embeddingsService: EmbeddingsService,
    private pineconeService: PineconeService,
  ) {}

  async search(query: string, topK: number = 5) {
    this.logger.log(`Searching for: "${query}" (topK: ${topK})`);

    const queryEmbedding = await this.embeddingsService.generateEmbedding(query);
    const results = await this.pineconeService.query(queryEmbedding, topK);

    return {
      results: results.map((match) => ({
        documentId: match.metadata?.documentId as string,
        title: match.metadata?.title as string,
        content: match.metadata?.content as string,
        score: match.score || 0,
      })),
      query,
    };
  }
}
