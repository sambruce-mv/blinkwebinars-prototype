import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { IdentityPlatformService } from './identity-platform.service';
import { TokenService } from './jwt.service';
import { LoginDto } from '../models/login.dto';
import { RegisterDto } from '../models/register.dto';
import { GoogleLoginDto } from '../models/google-login.dto';
import { RefreshTokenDto } from '../models/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private identityPlatform: IdentityPlatformService,
    private tokenService: TokenService,
  ) {}

  async login(loginDto: LoginDto) {
    const ipResponse = await this.identityPlatform.signInWithPassword(
      loginDto.email,
      loginDto.password,
    );

    let user = await this.prisma.user.findUnique({
      where: { firebaseUid: ipResponse.localId },
    });

    if (!user) {
      // Use upsert to handle case where user was deleted from Identity Platform
      // but still exists in local DB (same email, different firebaseUid)
      user = await this.prisma.user.upsert({
        where: { email: ipResponse.email },
        update: {
          firebaseUid: ipResponse.localId,
          displayName: ipResponse.displayName || undefined,
          authProvider: 'EMAIL',
        },
        create: {
          email: ipResponse.email,
          firebaseUid: ipResponse.localId,
          displayName: ipResponse.displayName || null,
          authProvider: 'EMAIL',
        },
      });
    }

    const tokens = this.tokenService.generateTokens(user);

    return { user, ...tokens };
  }

  async register(registerDto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: { email: registerDto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const ipResponse = await this.identityPlatform.signUp(
      registerDto.email,
      registerDto.password,
      registerDto.displayName,
    );

    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        firebaseUid: ipResponse.localId,
        displayName: registerDto.displayName || null,
        authProvider: 'EMAIL',
      },
    });

    const tokens = this.tokenService.generateTokens(user);

    return { user, ...tokens };
  }

  async loginWithGoogle(googleLoginDto: GoogleLoginDto) {
    const ipResponse = await this.identityPlatform.signInWithIdp(
      googleLoginDto.idToken,
    );

    let user = await this.prisma.user.findUnique({
      where: { firebaseUid: ipResponse.localId },
    });

    if (!user) {
      // Use upsert to handle case where user was deleted from Identity Platform
      // but still exists in local DB (same email, different firebaseUid)
      user = await this.prisma.user.upsert({
        where: { email: ipResponse.email },
        update: {
          firebaseUid: ipResponse.localId,
          displayName: ipResponse.displayName || undefined,
          photoUrl: ipResponse.photoUrl || undefined,
          authProvider: 'GOOGLE',
        },
        create: {
          email: ipResponse.email,
          firebaseUid: ipResponse.localId,
          displayName: ipResponse.displayName || null,
          photoUrl: ipResponse.photoUrl || null,
          authProvider: 'GOOGLE',
        },
      });
    }

    const tokens = this.tokenService.generateTokens(user);

    return { user, ...tokens };
  }

  async refresh(refreshTokenDto: RefreshTokenDto) {
    const payload = this.tokenService.verifyRefreshToken(
      refreshTokenDto.refreshToken,
    );

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const accessToken = this.tokenService.generateTokens(user).accessToken;

    return { accessToken };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
