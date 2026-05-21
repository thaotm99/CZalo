import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { User } from '../../../system-db/entities/user.entity';
import { UserSettings } from '../../../system-db/entities/user-settings.entity';

const makeUserRepo = () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});
const makeSettingsRepo = () => ({ create: jest.fn(), save: jest.fn() });

async function buildModule() {
  const settingsRepo = makeSettingsRepo();
  settingsRepo.create.mockReturnValue({});
  settingsRepo.save.mockResolvedValue({});

  const m = await Test.createTestingModule({
    providers: [
      AuthService,
      { provide: getRepositoryToken(User),         useValue: makeUserRepo() },
      { provide: getRepositoryToken(UserSettings), useValue: settingsRepo },
      { provide: JwtService,    useValue: { sign: jest.fn().mockReturnValue('tok') } },
      { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('secret') } },
    ],
  }).compile();

  return {
    service:      m.get(AuthService),
    userRepo:     m.get(getRepositoryToken(User)),
    settingsRepo: m.get(getRepositoryToken(UserSettings)),
  };
}

describe('AuthService', () => {
  // ── register ────────────────────────────────────────────────────────────
  describe('register', () => {
    it('throws ConflictException when phone already exists', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue({ id: 'u1' });
      await expect(
        service.register({ phone: '0912345678', password: 'pass123', displayName: 'Test' }),
      ).rejects.toThrow(ConflictException);
    });

    it('returns tokens on successful registration', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue(null);
      userRepo.create.mockReturnValue({ id: 'u1', phone: '0912345678' });
      userRepo.save.mockResolvedValue({ id: 'u1', phone: '0912345678', plan: 'free' });

      const result = await service.register({
        phone: '0912345678', password: 'pass123', displayName: 'Driver',
      });
      expect(result).toHaveProperty('accessToken', 'tok');
      expect(result).toHaveProperty('refreshToken', 'tok');
      expect(result).toHaveProperty('userId', 'u1');
    });
  });

  // ── login ────────────────────────────────────────────────────────────────
  describe('login', () => {
    it('throws UnauthorizedException for unknown phone', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue(null);
      await expect(service.login({ phone: '0900000000', password: 'x' }))
        .rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for wrong password', async () => {
      const { service, userRepo } = await buildModule();
      const hash = await bcrypt.hash('correct', 10);
      userRepo.findOne.mockResolvedValue({ id: 'u1', passwordHash: hash, isActive: true });
      await expect(service.login({ phone: '0912345678', password: 'wrong' }))
        .rejects.toThrow(UnauthorizedException);
    });

    it('returns tokens for valid credentials', async () => {
      const { service, userRepo } = await buildModule();
      const hash = await bcrypt.hash('pass123', 10);
      userRepo.findOne.mockResolvedValue({ id: 'u1', phone: '0912345678', passwordHash: hash, plan: 'free', isActive: true });
      userRepo.update.mockResolvedValue(undefined);

      const result = await service.login({ phone: '0912345678', password: 'pass123' });
      expect(result).toHaveProperty('accessToken');
    });
  });

  // ── refresh ──────────────────────────────────────────────────────────────
  describe('refresh', () => {
    it('throws UnauthorizedException for inactive user', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue(null);
      await expect(service.refresh('u1')).rejects.toThrow(UnauthorizedException);
    });

    it('returns new tokens for active user', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue({ id: 'u1', phone: '0912345678', plan: 'free', isActive: true });
      const result = await service.refresh('u1');
      expect(result).toHaveProperty('accessToken');
    });
  });

  // ── Zalo link/unlink ─────────────────────────────────────────────────────
  describe('linkZalo / unlinkZalo', () => {
    it('encrypts and stores Zalo tokens', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.update.mockResolvedValue(undefined);

      const result = await service.linkZalo('u1', {
        zaloUserId: 'z123',
        accessToken: 'zalo-at',
        refreshToken: 'zalo-rt',
      });
      expect(result).toEqual({ linked: true });
      expect(userRepo.update).toHaveBeenCalledWith(
        'u1',
        expect.objectContaining({ zaloUserId: 'z123' }),
      );
      // Stored token must be encrypted (not plain text)
      const call = userRepo.update.mock.calls[0][1];
      expect(call.zaloAccessToken).not.toBe('zalo-at');
      expect(call.zaloAccessToken).toContain(':');
    });

    it('clears Zalo fields on unlink', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.update.mockResolvedValue(undefined);
      const result = await service.unlinkZalo('u1');
      expect(result).toEqual({ linked: false });
      expect(userRepo.update).toHaveBeenCalledWith('u1', {
        zaloUserId: null, zaloAccessToken: null, zaloRefreshToken: null, zaloLinkedAt: null,
      });
    });

    it('stores null for zaloRefreshToken when refreshToken not provided', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.update.mockResolvedValue(undefined);

      await service.linkZalo('u1', { zaloUserId: 'z123', accessToken: 'zalo-at' });
      const call = userRepo.update.mock.calls[0][1];
      expect(call.zaloRefreshToken).toBeNull();
    });

    it('throws NotFoundException when no Zalo token stored', async () => {
      const { service, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue({ id: 'u1', zaloAccessToken: null });
      await expect(service.getZaloTokens('u1')).rejects.toThrow(NotFoundException);
    });

    it('decrypts and returns both tokens from getZaloTokens', async () => {
      const { service, userRepo } = await buildModule();
      // Pre-encrypt tokens using same key the mock ConfigService returns ('secret')
      const { encrypt } = await import('../../common/utils/encryption.util');
      const encAt = encrypt('real-at', 'secret');
      const encRt = encrypt('real-rt', 'secret');
      userRepo.findOne.mockResolvedValue({
        id: 'u1', zaloAccessToken: encAt, zaloRefreshToken: encRt,
      });

      const result = await service.getZaloTokens('u1');
      expect(result.accessToken).toBe('real-at');
      expect(result.refreshToken).toBe('real-rt');
    });

    it('returns null refreshToken when zaloRefreshToken not stored', async () => {
      const { service, userRepo } = await buildModule();
      const { encrypt } = await import('../../common/utils/encryption.util');
      const encAt = encrypt('real-at', 'secret');
      userRepo.findOne.mockResolvedValue({
        id: 'u1', zaloAccessToken: encAt, zaloRefreshToken: null,
      });

      const result = await service.getZaloTokens('u1');
      expect(result.refreshToken).toBeNull();
    });
  });
});
