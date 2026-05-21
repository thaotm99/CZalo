import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../../../system-db/entities/user.entity';

const makeUserRepo = () => ({ findOne: jest.fn() });

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      JwtStrategy,
      { provide: getRepositoryToken(User), useValue: makeUserRepo() },
      { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('jwt-secret') } },
    ],
  }).compile();
  return { strategy: m.get(JwtStrategy), userRepo: m.get(getRepositoryToken(User)) };
}

describe('JwtStrategy', () => {
  describe('validate', () => {
    it('returns user when found and active', async () => {
      const { strategy, userRepo } = await buildModule();
      const user = { id: 'u1', phone: '0912345678', isActive: true } as User;
      userRepo.findOne.mockResolvedValue(user);

      const result = await strategy.validate({ sub: 'u1', phone: '0912345678', plan: 'free' });
      expect(result).toBe(user);
      expect(userRepo.findOne).toHaveBeenCalledWith({ where: { id: 'u1', isActive: true } });
    });

    it('throws UnauthorizedException when user not found', async () => {
      const { strategy, userRepo } = await buildModule();
      userRepo.findOne.mockResolvedValue(null);

      await expect(
        strategy.validate({ sub: 'u99', phone: '0900000000', plan: 'free' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when user is inactive', async () => {
      const { strategy, userRepo } = await buildModule();
      // TypeORM query filters isActive: true — returns null for inactive users
      userRepo.findOne.mockResolvedValue(null);

      await expect(
        strategy.validate({ sub: 'u1', phone: '0912345678', plan: 'free' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
