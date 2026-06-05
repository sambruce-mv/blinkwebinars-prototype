import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PostsService } from '../services/posts.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  createPostSchema,
  updatePostSchema,
  paginationSchema,
} from '@mindvalley-ai-advanced/shared';
import { POSTS_ROUTES } from '../routes/posts.routes';
import { CreatePostDto } from '../models/create-post.dto';
import { UpdatePostDto } from '../models/update-post.dto';

@ApiTags('Posts')
@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get(POSTS_ROUTES.BASE)
  async findAll(
    @Query(new ZodValidationPipe(paginationSchema)) query: { page: number; limit: number },
  ) {
    return this.postsService.findAll(query.page, query.limit);
  }

  @Get(POSTS_ROUTES.BY_ID)
  async findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Post(POSTS_ROUTES.BASE)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UsePipes(new ZodValidationPipe(createPostSchema))
  async create(
    @Body() createPostDto: CreatePostDto,
    @CurrentUser() user: { uid: string },
  ) {
    return this.postsService.create(createPostDto, user.uid);
  }

  @Patch(POSTS_ROUTES.BY_ID)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePostSchema)) updatePostDto: UpdatePostDto,
    @CurrentUser() user: { uid: string },
  ) {
    return this.postsService.update(id, updatePostDto, user.uid);
  }

  @Delete(POSTS_ROUTES.BY_ID)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: { uid: string },
  ) {
    return this.postsService.remove(id, user.uid);
  }
}
