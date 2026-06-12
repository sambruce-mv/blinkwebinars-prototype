import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ViewerEventsService } from '../services/viewer-events.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  recordEventSchema,
  queryEventsSchema,
  type QueryEventsInput,
} from '@mindvalley-ai-advanced/shared';
import { VIEWER_EVENTS_ROUTES } from '../routes/viewer-events.routes';
import { RecordEventDto } from '../models/record-event.dto';

@ApiTags('Viewer Events')
@Controller()
export class ViewerEventsController {
  constructor(private readonly viewerEventsService: ViewerEventsService) {}

  @Post(VIEWER_EVENTS_ROUTES.BASE)
  async record(
    @Body(new ZodValidationPipe(recordEventSchema)) dto: RecordEventDto,
  ) {
    return this.viewerEventsService.record(dto);
  }

  @Get(VIEWER_EVENTS_ROUTES.BASE)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  async findMany(
    @Query(new ZodValidationPipe(queryEventsSchema)) query: QueryEventsInput,
  ) {
    return this.viewerEventsService.findMany(query);
  }

  @Get(VIEWER_EVENTS_ROUTES.VIEWER_TIMELINE)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  async getViewerTimeline(@Param('viewerId') viewerId: string) {
    return this.viewerEventsService.getViewerTimeline(viewerId);
  }
}
