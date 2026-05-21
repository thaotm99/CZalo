import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SettingsService } from './settings.service';
import { UserSettings } from '../../../system-db/entities/user-settings.entity';

const makeRepo = () => ({
  findOne: jest.fn(),
  update: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      SettingsService,
      { provide: getRepositoryToken(UserSettings), useValue: makeRepo() },
    ],
  }).compile();
  return { service: m.get(SettingsService), repo: m.get(getRepositoryToken(UserSettings)) };
}

describe('SettingsService', () => {
  // ── findByUserId ──────────────────────────────────────────────────────────
  describe('findByUserId', () => {
    it('returns settings when found', async () => {
      const { service, repo } = await buildModule();
      const settings = { id: 's1', userId: 'u1' } as UserSettings;
      repo.findOne.mockResolvedValue(settings);

      const result = await service.findByUserId('u1');
      expect(result).toEqual(settings);
      expect(repo.findOne).toHaveBeenCalledWith({ where: { userId: 'u1' } });
    });

    it('throws NotFoundException when settings do not exist', async () => {
      const { service, repo } = await buildModule();
      repo.findOne.mockResolvedValue(null);
      await expect(service.findByUserId('u99')).rejects.toThrow(NotFoundException);
    });
  });

  // ── update ────────────────────────────────────────────────────────────────
  describe('update', () => {
    it('updates settings and returns updated record', async () => {
      const { service, repo } = await buildModule();
      const updated = { id: 's1', userId: 'u1', autoReplyEnabled: true } as unknown as UserSettings;
      repo.update.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValue(updated);

      const result = await service.update('u1', { autoReplyEnabled: true } as any);
      expect(repo.update).toHaveBeenCalledWith({ userId: 'u1' }, { autoReplyEnabled: true });
      expect(result).toEqual(updated);
    });

    it('throws NotFoundException when settings not found after update', async () => {
      const { service, repo } = await buildModule();
      repo.update.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValue(null);

      await expect(service.update('u99', {} as any)).rejects.toThrow(NotFoundException);
    });
  });
});
