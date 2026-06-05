import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../auth/controllers/auth.controller';
import { AuthService } from '../../auth/services/auth.service';
import { TokenService } from '../../auth/services/jwt.service';
import { ConfigService } from '@nestjs/config';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    login: jest.fn(),
    register: jest.fn(),
    loginWithGoogle: jest.fn(),
    refresh: jest.fn(),
    getProfile: jest.fn(),
  };

  const mockTokenService = {
    verifyAccessToken: jest.fn(),
    verifyRefreshToken: jest.fn(),
    generateTokens: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: TokenService, useValue: mockTokenService },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should call authService.login', async () => {
      const dto = { email: 'test@test.com', password: 'password123' };
      const result = {
        user: { id: '1' },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      mockAuthService.login.mockResolvedValue(result);

      expect(await controller.login(dto)).toEqual(result);
      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('register', () => {
    it('should call authService.register', async () => {
      const dto = { email: 'test@test.com', password: 'password123' };
      const result = {
        user: { id: '1' },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      mockAuthService.register.mockResolvedValue(result);

      expect(await controller.register(dto)).toEqual(result);
      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe('googleLogin', () => {
    it('should call authService.loginWithGoogle', async () => {
      const dto = { idToken: 'google-id-token' };
      const result = {
        user: { id: '1' },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      mockAuthService.loginWithGoogle.mockResolvedValue(result);

      expect(await controller.googleLogin(dto)).toEqual(result);
      expect(mockAuthService.loginWithGoogle).toHaveBeenCalledWith(dto);
    });
  });

  describe('refresh', () => {
    it('should call authService.refresh', async () => {
      const dto = { refreshToken: 'refresh-token' };
      const result = { accessToken: 'new-access-token' };
      mockAuthService.refresh.mockResolvedValue(result);

      expect(await controller.refresh(dto)).toEqual(result);
      expect(mockAuthService.refresh).toHaveBeenCalledWith(dto);
    });
  });
});
