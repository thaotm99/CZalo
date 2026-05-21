import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PushTokensService } from './push-tokens.service';
import { PushToken, DevicePlatform } from '../../../system-db/entities/push-token.entity';

const makeRepo = () => ({
  findOne: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      PushTokensService,
      { provide: getRepositoryToken(PushToken), useValue: makeRepo() },
    ],
  }).compile();
  return { service: m.get(PushTokensService), repo: m.get(getRepositoryToken(PushToken)) };
}

describe('PushTokensService', () => {
  describe('upsert', () => {
    it('updates token when record for platform already exists', async () => {
      const { service, repo } = await buildModule();
      const existing = { id: 'pt1', userId: 'u1', platform: DevicePlatform.ANDROID, token: 'old-token' } as PushToken;
      repo.findOne.mockResolvedValue(existing);
      repo.update.mockResolvedValue(undefined);

      const result = await service.upsert('u1', { platform: DevicePlatform.ANDROID, token: 'new-token' });
      expect(repo.update).toHaveBeenCalledWith('pt1', { token: 'new-token' });
      expect(result.token).toBe('new-token');
    });

    it('creates new record when no existing token for platform', async () => {
      const { service, repo } = await buildModule();
      const newToken = { id: 'pt2', userId: 'u1', platform: DevicePlatform.IOS, token: 'ios-tok' } as PushToken;
      repo.findOne.mockResolvedValue(null);
      repo.create.mockReturnValue(newToken);
      repo.save.mockResolvedValue(newToken);

      const result = await service.upsert('u1', { platform: DevicePlatform.IOS, token: 'ios-tok' });
      expect(repo.create).toHaveBeenCalledWith({ userId: 'u1', platform: DevicePlatform.IOS, token: 'ios-tok' });
      expect(result).toEqual(newToken);
    });

    it('does not mix platforms — android does not overwrite ios', async () => {
      const { service, repo } = await buildModule();
      repo.findOne.mockResolvedValue(null);
      const ios = { id: 'pt3', userId: 'u1', platform: DevicePlatform.IOS, token: 'tok' } as PushToken;
      repo.create.mockReturnValue(ios);
      repo.save.mockResolvedValue(ios);

      await service.upsert('u1', { platform: DevicePlatform.IOS, token: 'tok' });
      expect(repo.findOne).toHaveBeenCalledWith({
        where: { userId: 'u1', platform: DevicePlatform.IOS },
      });
    });
  });
});
