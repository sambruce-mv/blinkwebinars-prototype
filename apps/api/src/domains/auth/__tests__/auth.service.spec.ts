import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { AuthService } from '../../auth/services/auth.service';
import { IdentityPlatformService } from '../../auth/services/identity-platform.service';
import { TokenService } from '../../auth/services/jwt.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
    },
  };

  const mockIdentityPlatform = {
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signInWithIdp: jest.fn(),
  };

  const mockTokenService = {
    generateTokens: jest.fn(),
    verifyRefreshToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: IdentityPlatformService, useValue: mockIdentityPlatform },
        { provide: TokenService, useValue: mockTokenService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should login an existing user', async () => {
      const user = { id: 'user-1', email: 'test@test.com', role: 'USER' };
      mockIdentityPlatform.signInWithPassword.mockResolvedValue({
        localId: 'ip-uid-1',
        email: 'test@test.com',
      });
      mockPrismaService.user.findUnique.mockResolvedValue(user);
      mockTokenService.generateTokens.mockReturnValue({
        accessToken: 'at',
        refreshToken: 'rt',
      });

      const result = await service.login({
        email: 'test@test.com',
        password: 'password',
      });

      expect(result).toEqual({
        user,
        accessToken: 'at',
        refreshToken: 'rt',
      });
    });

    it('should upsert a new user on first login', async () => {
      const newUser = { id: 'user-2', email: 'new@test.com', role: 'USER' };
      mockIdentityPlatform.signInWithPassword.mockResolvedValue({
        localId: 'ip-uid-2',
        email: 'new@test.com',
      });
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.upsert.mockResolvedValue(newUser);
      mockTokenService.generateTokens.mockReturnValue({
        accessToken: 'at',
        refreshToken: 'rt',
      });

      const result = await service.login({
        email: 'new@test.com',
        password: 'password',
      });

      expect(mockPrismaService.user.upsert).toHaveBeenCalled();
      expect(result.user).toEqual(newUser);
    });
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const user = { id: 'user-1', email: 'test@test.com', role: 'USER' };
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockIdentityPlatform.signUp.mockResolvedValue({
        localId: 'ip-uid-1',
        email: 'test@test.com',
      });
      mockPrismaService.user.create.mockResolvedValue(user);
      mockTokenService.generateTokens.mockReturnValue({
        accessToken: 'at',
        refreshToken: 'rt',
      });

      const result = await service.register({
        email: 'test@test.com',
        password: 'password123',
      });

      expect(result).toEqual({
        user,
        accessToken: 'at',
        refreshToken: 'rt',
      });
    });

    it('should throw ConflictException if email exists', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({ id: 'existing' });

      await expect(
        service.register({
          email: 'test@test.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('refresh', () => {
    it('should return a new access token', async () => {
      const user = { id: 'user-1', email: 'test@test.com', role: 'USER' };
      mockTokenService.verifyRefreshToken.mockReturnValue({ sub: 'user-1' });
      mockPrismaService.user.findUnique.mockResolvedValue(user);
      mockTokenService.generateTokens.mockReturnValue({
        accessToken: 'new-at',
        refreshToken: 'rt',
      });

      const result = await service.refresh({ refreshToken: 'valid-rt' });

      expect(result).toEqual({ accessToken: 'new-at' });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockTokenService.verifyRefreshToken.mockReturnValue({ sub: 'missing' });
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.refresh({ refreshToken: 'valid-rt' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getProfile', () => {
    it('should return user by id', async () => {
      const user = { id: 'user-1', email: 'test@test.com' };
      mockPrismaService.user.findUnique.mockResolvedValue(user);

      const result = await service.getProfile('user-1');

      expect(result).toEqual(user);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.getProfile('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
