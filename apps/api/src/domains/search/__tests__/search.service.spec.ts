import { Test, TestingModule } from '@nestjs/testing';
import { SearchService } from '../../search/services/search.service';
import { EmbeddingsService } from '../../search/services/embeddings.service';
import { PineconeService } from '../../search/services/pinecone.service';

describe('SearchService', () => {
  let service: SearchService;

  const mockEmbeddingsService = {
    generateEmbedding: jest.fn(),
  };

  const mockPineconeService = {
    query: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchService,
        { provide: EmbeddingsService, useValue: mockEmbeddingsService },
        { provide: PineconeService, useValue: mockPineconeService },
      ],
    }).compile();

    service = module.get<SearchService>(SearchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('search', () => {
    it('should return search results', async () => {
      const mockEmbedding = [0.1, 0.2, 0.3];
      const mockMatches = [
        { metadata: { documentId: '1', title: 'Test', content: 'Content' }, score: 0.9 },
      ];

      mockEmbeddingsService.generateEmbedding.mockResolvedValue(mockEmbedding);
      mockPineconeService.query.mockResolvedValue(mockMatches);

      const result = await service.search('test query', 5);

      expect(result.results).toHaveLength(1);
      expect(result.query).toBe('test query');
    });
  });
});
