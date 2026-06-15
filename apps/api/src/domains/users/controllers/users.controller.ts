import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  listUsersSchema,
  updateUserRoleSchema,
  type ListUsersInput,
  type UpdateUserRoleInput,
} from '@mindvalley-ai-advanced/shared';
import { USERS_ROUTES } from '../routes/users.routes';

@ApiTags('Users')
@Controller()
@UseGuards(AuthGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(USERS_ROUTES.BASE)
  @Roles('ADMIN')
  async findAll(
    @Query(new ZodValidationPipe(listUsersSchema)) query: ListUsersInput,
  ) {
    return this.usersService.findAll(query.page, query.limit, query.search, query.role);
  }

  @Get(USERS_ROUTES.ACTIVITY)
  @Roles('ADMIN')
  async getActivity(@Param('id') id: string) {
    return this.usersService.getUserActivity(id);
  }

  @Get(USERS_ROUTES.BY_ID)
  @Roles('ADMIN')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(USERS_ROUTES.ROLE)
  @Roles('SUPER_ADMIN')
  async updateRole(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateUserRoleSchema)) body: UpdateUserRoleInput,
  ) {
    return this.usersService.updateRole(id, body.role);
  }

  @Delete(USERS_ROUTES.BY_ID)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
