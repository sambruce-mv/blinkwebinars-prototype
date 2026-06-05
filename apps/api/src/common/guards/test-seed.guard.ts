import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TestSeedGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    if (nodeEnv === 'production') {
      throw new ForbiddenException('Test seed endpoints are not available in production');
    }

    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-e2e-api-key'];
    const expectedKey = this.configService.get<string>('E2E_TEST_API_KEY');

    if (!expectedKey || apiKey !== expectedKey) {
      throw new ForbiddenException('Invalid or missing E2E API key');
    }

    return true;
  }
}
