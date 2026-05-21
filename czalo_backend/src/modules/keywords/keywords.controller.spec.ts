import { Test } from '@nestjs/testing';
import { KeywordsController } from './keywords.controller';
import { KeywordsService } from './keywords.service';
import { KeywordType } from '../../../system-db/entities/keyword.entity';

const makeService = () => ({
  findAll:     jest.fn(),
  create:      jest.fn(),
  bulkReplace: jest.fn(),
  remove:      jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [KeywordsController],
    providers:   [{ provide: KeywordsService, useValue: makeService() }],
  }).compile();
  return { ctrl: m.get(KeywordsController), svc: m.get(KeywordsService) };
}

const user = { id: 'u1' } as any;

describe('KeywordsController', () => {
  describe('getAll', () => {
    it('returns all keywords when no type filter', async () => {
      const { ctrl, svc } = await buildModule();
      (svc.findAll as jest.Mock).mockResolvedValue([]);
      await ctrl.getAll(user, undefined);
      expect(svc.findAll).toHaveBeenCalledWith('u1', undefined);
    });

    it('passes type filter to service', async () => {
      const { ctrl, svc } = await buildModule();
      (svc.findAll as jest.Mock).mockResolvedValue([]);
      await ctrl.getAll(user, KeywordType.FILTER);
      expect(svc.findAll).toHaveBeenCalledWith('u1', KeywordType.FILTER);
    });
  });

  describe('create', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { keyword: 'Hà Nội', type: KeywordType.FILTER };
      const kw  = { id: 'k1', ...dto, userId: 'u1' };
      (svc.create as jest.Mock).mockResolvedValue(kw);
      const result = await ctrl.create(user, dto);
      expect(svc.create).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual(kw);
    });
  });

  describe('bulkReplace', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { type: KeywordType.HIDE, keywords: ['A', 'B'] };
      (svc.bulkReplace as jest.Mock).mockResolvedValue([]);
      await ctrl.bulkReplace(user, dto as any);
      expect(svc.bulkReplace).toHaveBeenCalledWith('u1', dto);
    });
  });

  describe('remove', () => {
    it('delegates to service with user id and keyword id', async () => {
      const { ctrl, svc } = await buildModule();
      (svc.remove as jest.Mock).mockResolvedValue(undefined);
      await ctrl.remove(user, 'k1');
      expect(svc.remove).toHaveBeenCalledWith('u1', 'k1');
    });
  });
});
