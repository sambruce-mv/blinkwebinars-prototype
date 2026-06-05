import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SearchController } from './controllers/search.controller';
import { SearchService } from './services/search.service';
import { EmbeddingsService } from './services/embeddings.service';
import { PineconeService } from './services/pinecone.service';

@Module({
  imports: [AuthModule],
  controllers: [SearchController],
  providers: [SearchService, EmbeddingsService, PineconeService],
  exports: [SearchService, EmbeddingsService, PineconeService],
})
export class SearchModule {}
