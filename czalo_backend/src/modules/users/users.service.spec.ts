import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from '../../../system-db/entities/user.entity';

const makeRepo = () => ({
  findOne: jest.fn(),
  update: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      UsersService,
      { provide: getRepositoryToken(User), useValue: makeRepo() },
    ],
  }).compile();
  return { service: m.get(UsersService), repo: m.get(getRepositoryToken(User)) };
}

describe('UsersService', () => {
  // ── findById ─────────────────────────────────────────────────────────────
  describe('findById', () => {
    it('returns user when found', async () => {
      const { service, repo } = await buildModule();
      const user = { id: 'u1', displayName: 'Thao' } as User;
      repo.findOne.mockResolvedValue(user);

      const result = await service.findById('u1');
      expect(result).toEqual(user);
      expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 'u1' } });
    });

    it('throws NotFoundException when user does not exist', async () => {
      const { service, repo } = await buildModule();
      repo.findOne.mockResolvedValue(null);
      await expect(service.findById('u99')).rejects.toThrow(NotFoundException);
    });
  });

  // ── update ───────────────────────────────────────────────────────────────
  describe('update', () => {
    it('updates user and returns updated record', async () => {
      const { service, repo } = await buildModule();
      const updated = { id: 'u1', displayName: 'NewName' } as User;
      repo.update.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValue(updated);

      const result = await service.update('u1', { displayName: 'NewName' });
      expect(repo.update).toHaveBeenCalledWith('u1', { displayName: 'NewName' });
      expect(result).toEqual(updated);
    });

    it('throws NotFoundException when user not found after update', async () => {
      const { service, repo } = await buildModule();
      repo.update.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValue(null);

      await expect(service.update('u99', { displayName: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  // ── deactivate ───────────────────────────────────────────────────────────
  describe('deactivate', () => {
    it('sets isActive to false', async () => {
      const { service, repo } = await buildModule();
      repo.update.mockResolvedValue(undefined);

      await service.deactivate('u1');
      expect(repo.update).toHaveBeenCalledWith('u1', { isActive: false });
    });
  });
});
