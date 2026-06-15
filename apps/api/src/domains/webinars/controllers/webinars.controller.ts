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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { WebinarsService } from '../services/webinars.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  createWebinarSchema,
  updateWebinarSchema,
  requestUploadUrlSchema,
  confirmUploadSchema,
  paginationSchema,
  setSegmentAnglesSchema,
  getLandingSchema,
  getStreamUrlSchema,
  setSalesPageConfigSchema,
  getSalesPageSchema,
  type SetSegmentAnglesInput,
  type GetLandingInput,
  type GetStreamUrlInput,
  type SetSalesPageConfigInput,
  type GetSalesPageInput,
} from '@mindvalley-ai-advanced/shared';
import { WEBINARS_ROUTES } from '../routes/webinars.routes';
import { CreateWebinarDto } from '../models/create-webinar.dto';
import { UpdateWebinarDto } from '../models/update-webinar.dto';
import { RequestUploadUrlDto } from '../models/request-upload-url.dto';
import { ConfirmUploadDto } from '../models/confirm-upload.dto';

@ApiTags('Webinars')
@Controller()
export class WebinarsController {
  constructor(private readonly webinarsService: WebinarsService) {}

  @Get(WEBINARS_ROUTES.BASE)
  async findAll(
    @Query(new ZodValidationPipe(paginationSchema)) query: { page: number; limit: number },
  ) {
    return this.webinarsService.findAll(query.page, query.limit);
  }

  @Get(WEBINARS_ROUTES.BY_ID)
  async findOne(@Param('id') id: string) {
    return this.webinarsService.findOne(id);
  }

  @Post(WEBINARS_ROUTES.BASE)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UsePipes(new ZodValidationPipe(createWebinarSchema))
  async create(
    @Body() createWebinarDto: CreateWebinarDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.create(createWebinarDto, user.id);
  }

  @Patch(WEBINARS_ROUTES.BY_ID)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateWebinarSchema)) updateWebinarDto: UpdateWebinarDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.update(id, updateWebinarDto, user.id);
  }

  @Post(WEBINARS_ROUTES.UPLOAD_URL)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async requestUploadUrl(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(requestUploadUrlSchema)) dto: RequestUploadUrlDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.requestUploadUrl(id, dto, user.id);
  }

  @Post(WEBINARS_ROUTES.CONFIRM_UPLOAD)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async confirmUpload(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(confirmUploadSchema)) dto: ConfirmUploadDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.confirmUpload(id, dto, user.id);
  }

  @Post(WEBINARS_ROUTES.PUBLISH)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async publish(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.publish(id, user.id);
  }

  @Post(WEBINARS_ROUTES.UNPUBLISH)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async unpublish(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.unpublish(id, user.id);
  }

  @Delete(WEBINARS_ROUTES.BY_ID)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    await this.webinarsService.delete(id, user.id);
  }

  @Patch(WEBINARS_ROUTES.SEGMENT_ANGLES)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async setSegmentAngles(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(setSegmentAnglesSchema)) dto: SetSegmentAnglesInput,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.setSegmentAngles(id, dto, user.id);
  }

  @Get(WEBINARS_ROUTES.LANDING)
  async getLanding(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(getLandingSchema)) query: GetLandingInput,
  ) {
    return this.webinarsService.getLanding(id, query.segment);
  }

  @Get(WEBINARS_ROUTES.STREAM_URL)
  async getStreamUrl(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(getStreamUrlSchema)) query: GetStreamUrlInput,
  ) {
    return this.webinarsService.getStreamUrl(id, query.viewerId);
  }

  @Get(WEBINARS_ROUTES.SALES_PAGE)
  async getSalesPage(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(getSalesPageSchema)) query: GetSalesPageInput,
  ) {
    return this.webinarsService.getSalesPage(id, query.viewerId);
  }

  @Patch(WEBINARS_ROUTES.SALES_PAGE)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async setSalesPageConfig(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(setSalesPageConfigSchema)) dto: SetSalesPageConfigInput,
    @CurrentUser() user: { id: string },
  ) {
    return this.webinarsService.setSalesPageConfig(id, dto, user.id);
  }

  @Get(WEBINARS_ROUTES.FUNNEL_STATS)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  async getFunnelStats(@Param('id') id: string) {
    return this.webinarsService.getFunnelStats(id);
  }
}
