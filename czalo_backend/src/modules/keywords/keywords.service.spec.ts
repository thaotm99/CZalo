import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { KeywordsService } from './keywords.service';
import { Keyword, KeywordType } from '../../../system-db/entities/keyword.entity';

const makeRepo = () => ({
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      KeywordsService,
      { provide: getRepositoryToken(Keyword), useValue: makeRepo() },
    ],
  }).compile();
  return { service: m.get(KeywordsService), repo: m.get(getRepositoryToken(Keyword)) };
}

describe('KeywordsService', () => {
  // ── findAll ──────────────────────────────────────────────────────────────
  describe('findAll', () => {
    it('returns all keywords for user when no type filter', async () => {
      const { service, repo } = await buildModule();
      const kws = [{ id: '1', keyword: 'Hà Nội', type: KeywordType.FILTER }];
      repo.find.mockResolvedValue(kws);

      const result = await service.findAll('u1');
      expect(result).toEqual(kws);
      expect(repo.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { userId: 'u1' },
      }));
    });

    it('filters by type when provided', async () => {
      const { service, repo } = await buildModule();
      repo.find.mockResolvedValue([]);
      await service.findAll('u1', KeywordType.HIDE);
      expect(repo.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { userId: 'u1', type: KeywordType.HIDE },
      }));
    });
  });

  // ── create ───────────────────────────────────────────────────────────────
  describe('create', () => {
    it('creates a filter keyword', async () => {
      const { service, repo } = await buildModule();
      const kw = { id: '1', keyword: 'Hải Phòng', type: KeywordType.FILTER, userId: 'u1' };
      repo.create.mockReturnValue(kw);
      repo.save.mockResolvedValue(kw);

      const result = await service.create('u1', { keyword: 'Hải Phòng', type: KeywordType.FILTER });
      expect(result).toEqual(kw);
      expect(repo.create).toHaveBeenCalledWith({ keyword: 'Hải Phòng', type: KeywordType.FILTER, userId: 'u1' });
    });
  });

  // ── bulkReplace ──────────────────────────────────────────────────────────
  describe('bulkReplace', () => {
    it('deletes existing keywords of that type and inserts new ones', async () => {
      const { service, repo } = await buildModule();
      repo.delete.mockResolvedValue(undefined);
      repo.create.mockImplementation((v) => v);
      repo.save.mockImplementation((arr) => Promise.resolve(arr));

      const result = await service.bulkReplace('u1', {
        type: KeywordType.FILTER,
        keywords: ['Hà Nội', 'Hải Phòng', 'Nội Bài'],
      });

      expect(repo.delete).toHaveBeenCalledWith({ userId: 'u1', type: KeywordType.FILTER });
      expect(result).toHaveLength(3);
    });

    it('empties keywords when given empty array after ArrayNotEmpty guard', async () => {
      // BulkKeywordsDto enforces ArrayNotEmpty — this tests service handles 0 gracefully
      const { service, repo } = await buildModule();
      repo.delete.mockResolvedValue(undefined);
      repo.save.mockResolvedValue([]);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await service.bulkReplace('u1', { type: KeywordType.FILTER, keywords: [] } as any);
      expect(result).toHaveLength(0);
    });
  });

  // ── remove ───────────────────────────────────────────────────────────────
  describe('remove', () => {
    it('throws NotFoundException when keyword does not belong to user', async () => {
      const { service, repo } = await buildModule();
      repo.findOne.mockResolvedValue(null);
      await expect(service.remove('u1', 'kw-99')).rejects.toThrow(NotFoundException);
    });

    it('calls remove when keyword exists', async () => {
      const { service, repo } = await buildModule();
      const kw = { id: 'kw-1', keyword: 'Hà Nội', userId: 'u1' };
      repo.findOne.mockResolvedValue(kw);
      repo.remove.mockResolvedValue(undefined);

      await service.remove('u1', 'kw-1');
      expect(repo.remove).toHaveBeenCalledWith(kw);
    });
  });
});
