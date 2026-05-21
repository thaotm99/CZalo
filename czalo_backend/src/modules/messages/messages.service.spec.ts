import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { Message, MessageStatus } from '../../../system-db/entities/message.entity';

const makeRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  createQueryBuilder: jest.fn(),
});

const makeQb = (items: Message[], total: number) => {
  const qb: Record<string, jest.Mock> = {};
  const chain = (fn: string) => { qb[fn] = jest.fn().mockReturnValue(qb); };
  ['where', 'orderBy', 'skip', 'take', 'andWhere'].forEach(chain);
  qb['getManyAndCount'] = jest.fn().mockResolvedValue([items, total]);
  return qb;
};

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      MessagesService,
      { provide: getRepositoryToken(Message), useValue: makeRepo() },
    ],
  }).compile();
  return { service: m.get(MessagesService), repo: m.get(getRepositoryToken(Message)) };
}

describe('MessagesService', () => {
  // ── create ───────────────────────────────────────────────────────────────
  describe('create', () => {
    it('saves a new message for the user', async () => {
      const { service, repo } = await buildModule();
      const dto = { content: 'Hello', zaloSenderId: 'z1', zaloConversationId: 'c1', receivedAt: new Date() };
      const saved = { id: 'm1', userId: 'u1', ...dto };
      repo.create.mockReturnValue(saved);
      repo.save.mockResolvedValue(saved);

      const result = await service.create('u1', dto as any);
      expect(result).toEqual(saved);
      expect(repo.create).toHaveBeenCalledWith({ ...dto, userId: 'u1' });
    });
  });

  // ── findAll ──────────────────────────────────────────────────────────────
  describe('findAll', () => {
    it('returns paginated messages with total count', async () => {
      const { service, repo } = await buildModule();
      const msgs = [{ id: 'm1' }, { id: 'm2' }] as Message[];
      const qb = makeQb(msgs, 2);
      repo.createQueryBuilder.mockReturnValue(qb);

      const result = await service.findAll('u1', { page: 1, limit: 20 } as any);
      expect(result.items).toEqual(msgs);
      expect(result.total).toBe(2);
      expect(result.pages).toBe(1);
    });

    it('applies status filter when provided', async () => {
      const { service, repo } = await buildModule();
      const qb = makeQb([], 0);
      repo.createQueryBuilder.mockReturnValue(qb);

      await service.findAll('u1', { status: MessageStatus.UNREAD } as any);
      expect(qb['andWhere']).toHaveBeenCalledWith('m.status = :status', { status: MessageStatus.UNREAD });
    });

    it('applies matched filter when provided', async () => {
      const { service, repo } = await buildModule();
      const qb = makeQb([], 0);
      repo.createQueryBuilder.mockReturnValue(qb);

      await service.findAll('u1', { matched: true } as any);
      expect(qb['andWhere']).toHaveBeenCalledWith('m.matched = :matched', { matched: true });
    });

    it('applies date range filters when provided', async () => {
      const { service, repo } = await buildModule();
      const qb = makeQb([], 0);
      repo.createQueryBuilder.mockReturnValue(qb);
      const fromDate = '2024-01-01';
      const toDate = '2024-12-31';

      await service.findAll('u1', { fromDate, toDate } as any);
      expect(qb['andWhere']).toHaveBeenCalledWith('m.receivedAt >= :fromDate', { fromDate });
      expect(qb['andWhere']).toHaveBeenCalledWith('m.receivedAt <= :toDate', { toDate });
    });

    it('calculates page offset correctly', async () => {
      const { service, repo } = await buildModule();
      const qb = makeQb([], 0);
      repo.createQueryBuilder.mockReturnValue(qb);

      await service.findAll('u1', { page: 3, limit: 10 } as any);
      expect(qb['skip']).toHaveBeenCalledWith(20);
      expect(qb['take']).toHaveBeenCalledWith(10);
    });
  });

  // ── updateStatus ─────────────────────────────────────────────────────────
  describe('updateStatus', () => {
    it('throws NotFoundException when message not found', async () => {
      const { service, repo } = await buildModule();
      repo.findOne.mockResolvedValue(null);
      await expect(
        service.updateStatus('u1', 'm99', { status: MessageStatus.READ }),
      ).rejects.toThrow(NotFoundException);
    });

    it('sets repliedAt for terminal statuses (ACCEPTED)', async () => {
      const { service, repo } = await buildModule();
      const msg = { id: 'm1', userId: 'u1', status: MessageStatus.UNREAD } as Message;
      repo.findOne.mockResolvedValue(msg);
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateStatus('u1', 'm1', { status: MessageStatus.ACCEPTED });
      expect(repo.update).toHaveBeenCalledWith('m1', expect.objectContaining({
        status: MessageStatus.ACCEPTED,
        repliedAt: expect.any(Date),
      }));
      expect(result.status).toBe(MessageStatus.ACCEPTED);
    });

    it('sets repliedAt for terminal statuses (DECLINED)', async () => {
      const { service, repo } = await buildModule();
      const msg = { id: 'm1', userId: 'u1', status: MessageStatus.UNREAD } as Message;
      repo.findOne.mockResolvedValue(msg);
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateStatus('u1', 'm1', { status: MessageStatus.DECLINED });
      expect(result.repliedAt).toBeInstanceOf(Date);
    });

    it('does not set repliedAt for non-terminal status (READ)', async () => {
      const { service, repo } = await buildModule();
      const msg = { id: 'm1', userId: 'u1', status: MessageStatus.UNREAD } as Message;
      repo.findOne.mockResolvedValue(msg);
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateStatus('u1', 'm1', { status: MessageStatus.READ });
      expect(repo.update).toHaveBeenCalledWith('m1', { status: MessageStatus.READ });
      expect(result.repliedAt).toBeUndefined();
    });
  });
});
