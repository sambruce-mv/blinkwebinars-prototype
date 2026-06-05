import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  loginSchema,
  registerSchema,
  googleLoginSchema,
  refreshTokenSchema,
} from '@mindvalley-ai-advanced/shared';
import { AUTH_ROUTES } from '../routes/auth.routes';
import { LoginDto } from '../models/login.dto';
import { RegisterDto } from '../models/register.dto';
import { GoogleLoginDto } from '../models/google-login.dto';
import { RefreshTokenDto } from '../models/refresh-token.dto';

@ApiTags('Auth')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post(AUTH_ROUTES.LOGIN)
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post(AUTH_ROUTES.REGISTER)
  @UsePipes(new ZodValidationPipe(registerSchema))
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post(AUTH_ROUTES.GOOGLE)
  @UsePipes(new ZodValidationPipe(googleLoginSchema))
  async googleLogin(@Body() googleLoginDto: GoogleLoginDto) {
    return this.authService.loginWithGoogle(googleLoginDto);
  }

  @Post(AUTH_ROUTES.REFRESH)
  @UsePipes(new ZodValidationPipe(refreshTokenSchema))
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refresh(refreshTokenDto);
  }

  @Get(AUTH_ROUTES.ME)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async me(@CurrentUser('id') userId: string) {
    return this.authService.getProfile(userId);
  }
}
