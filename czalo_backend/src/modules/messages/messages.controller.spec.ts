import { Test } from '@nestjs/testing';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { MessageStatus } from '../../../system-db/entities/message.entity';

const makeService = () => ({
  findAll:      jest.fn(),
  create:       jest.fn(),
  updateStatus: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [MessagesController],
    providers:   [{ provide: MessagesService, useValue: makeService() }],
  }).compile();
  return { ctrl: m.get(MessagesController), svc: m.get(MessagesService) };
}

const user = { id: 'u1' } as any;

describe('MessagesController', () => {
  describe('getAll', () => {
    it('delegates to service with user id and query', async () => {
      const { ctrl, svc } = await buildModule();
      const query = { page: 1, limit: 20 } as any;
      (svc.findAll as jest.Mock).mockResolvedValue({ items: [], total: 0 });
      const result = await ctrl.getAll(user, query);
      expect(svc.findAll).toHaveBeenCalledWith('u1', query);
      expect(result).toEqual({ items: [], total: 0 });
    });
  });

  describe('create', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { content: 'Hi', zaloSenderId: 'z1', zaloConversationId: 'c1', receivedAt: new Date() } as any;
      const msg = { id: 'm1', ...dto, userId: 'u1' };
      (svc.create as jest.Mock).mockResolvedValue(msg);
      const result = await ctrl.create(user, dto);
      expect(svc.create).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual(msg);
    });
  });

  describe('updateStatus', () => {
    it('delegates to service with user id, message id, and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { status: MessageStatus.ACCEPTED };
      const msg = { id: 'm1', status: MessageStatus.ACCEPTED };
      (svc.updateStatus as jest.Mock).mockResolvedValue(msg);
      const result = await ctrl.updateStatus(user, 'm1', dto);
      expect(svc.updateStatus).toHaveBeenCalledWith('u1', 'm1', dto);
      expect(result).toEqual(msg);
    });
  });
});
