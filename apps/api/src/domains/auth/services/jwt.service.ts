import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService as NestJwtService } from '@nestjs/jwt';

interface UserPayload {
  id: string;
  email: string;
  role: string;
}

interface AccessTokenPayload {
  sub: string;
  email: string;
  role: string;
}

interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
}

@Injectable()
export class TokenService {
  private readonly refreshSecret: string;

  constructor(
    private nestJwtService: NestJwtService,
    private configService: ConfigService,
  ) {
    this.refreshSecret = this.configService.get<string>('jwt.refreshSecret', '');
  }

  generateTokens(user: UserPayload): {
    accessToken: string;
    refreshToken: string;
  } {
    const accessToken = this.nestJwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: '1h' },
    );

    const refreshToken = this.nestJwtService.sign(
      { sub: user.id, type: 'refresh' },
      { secret: this.refreshSecret, expiresIn: '7d' },
    );

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return this.nestJwtService.verify<AccessTokenPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return this.nestJwtService.verify<RefreshTokenPayload>(token, {
        secret: this.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
