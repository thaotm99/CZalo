import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const makeAuthService = () => ({
  register:    jest.fn(),
  login:       jest.fn(),
  refresh:     jest.fn(),
  linkZalo:    jest.fn(),
  unlinkZalo:  jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [AuthController],
    providers: [
      { provide: AuthService,    useValue: makeAuthService() },
      { provide: JwtService,     useValue: { verify: jest.fn() } },
      { provide: ConfigService,  useValue: { get: jest.fn().mockReturnValue('secret') } },
    ],
  }).compile();

  return {
    controller: m.get(AuthController),
    authService: m.get(AuthService),
    jwtService:  m.get(JwtService),
  };
}

describe('AuthController', () => {
  // ── register ───────────────────────────────────────────────────────────────
  describe('register', () => {
    it('delegates to authService.register', async () => {
      const { controller, authService } = await buildModule();
      const tokens = { accessToken: 'at', refreshToken: 'rt', userId: 'u1' };
      (authService.register as jest.Mock).mockResolvedValue(tokens);

      const result = await controller.register({ phone: '0912345678', password: 'pass', displayName: 'Test' });
      expect(authService.register).toHaveBeenCalledWith({ phone: '0912345678', password: 'pass', displayName: 'Test' });
      expect(result).toEqual(tokens);
    });
  });

  // ── login ──────────────────────────────────────────────────────────────────
  describe('login', () => {
    it('delegates to authService.login', async () => {
      const { controller, authService } = await buildModule();
      const tokens = { accessToken: 'at', refreshToken: 'rt', userId: 'u1' };
      (authService.login as jest.Mock).mockResolvedValue(tokens);

      const result = await controller.login({ phone: '0912345678', password: 'pass' });
      expect(authService.login).toHaveBeenCalled();
      expect(result).toEqual(tokens);
    });
  });

  // ── refresh ────────────────────────────────────────────────────────────────
  describe('refresh', () => {
    it('verifies refresh token and delegates to authService.refresh', async () => {
      const { controller, authService, jwtService } = await buildModule();
      (jwtService.verify as jest.Mock).mockReturnValue({ sub: 'u1' });
      (authService.refresh as jest.Mock).mockResolvedValue({ accessToken: 'new-at', refreshToken: 'new-rt', userId: 'u1' });

      const result = await controller.refresh({ refreshToken: 'valid-rt' });
      expect(jwtService.verify).toHaveBeenCalledWith('valid-rt', { secret: 'secret' });
      expect(authService.refresh).toHaveBeenCalledWith('u1');
      expect(result).toHaveProperty('accessToken', 'new-at');
    });

    it('throws UnauthorizedException when refresh token is invalid', async () => {
      const { controller, jwtService } = await buildModule();
      (jwtService.verify as jest.Mock).mockImplementation(() => { throw new Error('jwt expired'); });

      await expect(controller.refresh({ refreshToken: 'bad-token' }))
        .rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when refresh token is malformed', async () => {
      const { controller, jwtService } = await buildModule();
      (jwtService.verify as jest.Mock).mockImplementation(() => { throw new Error('invalid signature'); });

      await expect(controller.refresh({ refreshToken: 'tampered' }))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  // ── linkZalo / unlinkZalo ──────────────────────────────────────────────────
  describe('linkZalo', () => {
    it('delegates to authService.linkZalo with user id', async () => {
      const { controller, authService } = await buildModule();
      (authService.linkZalo as jest.Mock).mockResolvedValue({ linked: true });
      const user = { id: 'u1' } as any;
      const dto  = { zaloUserId: 'z1', accessToken: 'at', refreshToken: 'rt' };

      const result = await controller.linkZalo(user, dto);
      expect(authService.linkZalo).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual({ linked: true });
    });
  });

  describe('unlinkZalo', () => {
    it('delegates to authService.unlinkZalo with user id', async () => {
      const { controller, authService } = await buildModule();
      (authService.unlinkZalo as jest.Mock).mockResolvedValue({ linked: false });
      const user = { id: 'u1' } as any;

      const result = await controller.unlinkZalo(user);
      expect(authService.unlinkZalo).toHaveBeenCalledWith('u1');
      expect(result).toEqual({ linked: false });
    });
  });
});
