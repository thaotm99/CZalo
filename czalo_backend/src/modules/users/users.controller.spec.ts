import { Test } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

const makeService = () => ({
  update:     jest.fn(),
  deactivate: jest.fn(),
});

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [UsersController],
    providers:   [{ provide: UsersService, useValue: makeService() }],
  }).compile();
  return { ctrl: m.get(UsersController), svc: m.get(UsersService) };
}

const user = { id: 'u1', displayName: 'Thao' } as any;

describe('UsersController', () => {
  describe('getMe', () => {
    it('returns the current user from request context', async () => {
      const { ctrl } = await buildModule();
      const result = ctrl.getMe(user);
      expect(result).toBe(user);
    });
  });

  describe('updateMe', () => {
    it('delegates to service with user id and dto', async () => {
      const { ctrl, svc } = await buildModule();
      const dto = { displayName: 'New Name' };
      const updated = { ...user, ...dto };
      (svc.update as jest.Mock).mockResolvedValue(updated);
      const result = await ctrl.updateMe(user, dto);
      expect(svc.update).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual(updated);
    });
  });

  describe('deleteMe', () => {
    it('delegates to service deactivate with user id', async () => {
      const { ctrl, svc } = await buildModule();
      (svc.deactivate as jest.Mock).mockResolvedValue(undefined);
      await ctrl.deleteMe(user);
      expect(svc.deactivate).toHaveBeenCalledWith('u1');
    });
  });
});
