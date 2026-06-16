import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ViewersService } from '../services/viewers.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  registerViewerSchema,
  scheduleViewerSchema,
  listWebinarViewersSchema,
  type ListWebinarViewersInput,
} from '@mindvalley-ai-advanced/shared';
import { VIEWERS_ROUTES } from '../routes/viewers.routes';
import { RegisterViewerDto } from '../models/register-viewer.dto';
import { ScheduleViewerDto } from '../models/schedule-viewer.dto';

@ApiTags('Viewers')
@Controller()
export class ViewersController {
  constructor(private readonly viewersService: ViewersService) {}

  @Get(VIEWERS_ROUTES.BASE)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  async findMany(
    @Param('webinarId') webinarId: string,
    @Query(new ZodValidationPipe(listWebinarViewersSchema)) query: ListWebinarViewersInput,
  ) {
    return this.viewersService.findManyByWebinar(webinarId, query.page, query.limit);
  }

  @Post(VIEWERS_ROUTES.BASE)
  async register(
    @Param('webinarId') webinarId: string,
    @Body(new ZodValidationPipe(registerViewerSchema)) dto: RegisterViewerDto,
  ) {
    return this.viewersService.register(webinarId, dto);
  }

  @Patch(VIEWERS_ROUTES.SCHEDULE)
  async schedule(
    @Param('webinarId') webinarId: string,
    @Param('viewerId') viewerId: string,
    @Body(new ZodValidationPipe(scheduleViewerSchema)) dto: ScheduleViewerDto,
  ) {
    return this.viewersService.schedule(webinarId, viewerId, dto);
  }
}
