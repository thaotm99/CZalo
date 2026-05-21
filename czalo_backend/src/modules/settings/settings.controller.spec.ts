import { Test } from '@nestjs/testing';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';

const makeService = () => ({
  findByUserId: jest.fn(),
  update:       jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [SettingsController],
    providers:   [{ provide: SettingsService, useValue: makeService() }],
  }).compile();
  return { ctrl: m.get(SettingsController), svc: m.get(SettingsService) };
}

const user = { id: 'u1' } as any;

describe('SettingsController', () => {
  describe('get', () => {
    it('delegates to service with user id', async () => {
      const { ctrl, svc } = await buildModule();
      const settings = { id: 's1', userId: 'u1' };
      (svc.findByUserId as jest.Mock).mockResolvedValue(settings);
      const result = await ctrl.get(user);
      expect(svc.findByUserId).toHaveBeenCalledWith('u1');
      expect(result).toEqual(settings);
    });
  });

  describe('update', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { autoReplyEnabled: true } as any;
      const updated = { id: 's1', userId: 'u1', ...dto };
      (svc.update as jest.Mock).mockResolvedValue(updated);
      const result = await ctrl.update(user, dto);
      expect(svc.update).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual(updated);
    });
  });
});
