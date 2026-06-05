import { Controller, Post, Body, UseGuards, UsePipes } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SearchService } from '../services/search.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { searchQuerySchema } from '@mindvalley-ai-advanced/shared';
import { SEARCH_ROUTES } from '../routes/search.routes';
import { SearchQueryDto } from '../models/search-query.dto';

@ApiTags('Search')
@Controller()
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Post(SEARCH_ROUTES.BASE)
  @UsePipes(new ZodValidationPipe(searchQuerySchema))
  async search(@Body() searchQueryDto: SearchQueryDto) {
    return this.searchService.search(searchQueryDto.query, searchQueryDto.topK);
  }
}
