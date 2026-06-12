import { Controller, Post, Patch, Body, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ViewersService } from '../services/viewers.service';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { registerViewerSchema, scheduleViewerSchema } from '@mindvalley-ai-advanced/shared';
import { VIEWERS_ROUTES } from '../routes/viewers.routes';
import { RegisterViewerDto } from '../models/register-viewer.dto';
import { ScheduleViewerDto } from '../models/schedule-viewer.dto';

@ApiTags('Viewers')
@Controller()
export class ViewersController {
  constructor(private readonly viewersService: ViewersService) {}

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
