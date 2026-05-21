import { Test } from '@nestjs/testing';
import { PushTokensController } from './push-tokens.controller';
import { PushTokensService } from './push-tokens.service';
import { DevicePlatform } from '../../../system-db/entities/push-token.entity';

const makeService = () => ({ upsert: jest.fn() });

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [PushTokensController],
    providers:   [{ provide: PushTokensService, useValue: makeService() }],
  }).compile();
  return { ctrl: m.get(PushTokensController), svc: m.get(PushTokensService) };
}

const user = { id: 'u1' } as any;

describe('PushTokensController', () => {
  describe('upsert', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto    = { platform: DevicePlatform.ANDROID, token: 'fcm-token-xyz' };
      const result = { id: 'pt1', userId: 'u1', ...dto };
      (svc.upsert as jest.Mock).mockResolvedValue(result);

      const res = await ctrl.upsert(user, dto);
      expect(svc.upsert).toHaveBeenCalledWith('u1', dto);
      expect(res).toEqual(result);
    });
  });
});
