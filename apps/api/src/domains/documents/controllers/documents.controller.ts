import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { DocumentsService } from '../services/documents.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { paginationSchema, createDocumentSchema } from '@mindvalley-ai-advanced/shared';
import { DOCUMENTS_ROUTES } from '../routes/documents.routes';
import { CreateDocumentDto } from '../models/create-document.dto';

@ApiTags('Documents')
@Controller()
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get(DOCUMENTS_ROUTES.BASE)
  @Roles('ADMIN')
  async findAll(
    @Query(new ZodValidationPipe(paginationSchema)) query: { page: number; limit: number },
  ) {
    return this.documentsService.findAll(query.page, query.limit);
  }

  @Get(DOCUMENTS_ROUTES.BY_ID)
  @Roles('ADMIN')
  async findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Post(DOCUMENTS_ROUTES.UPLOAD)
  @Roles('ADMIN')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body(new ZodValidationPipe(createDocumentSchema)) body: CreateDocumentDto,
    @CurrentUser() user: { uid: string },
  ) {
    return this.documentsService.upload(file, body.title, user.uid);
  }

  @Delete(DOCUMENTS_ROUTES.BY_ID)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}
