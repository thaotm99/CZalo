import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SubscriptionsService } from './subscriptions.service';
import {
  Subscription,
  SubscriptionPlanType,
  SubscriptionStatus,
  PLAN_AMOUNTS,
} from '../../../system-db/entities/subscription.entity';
import { User, PlanType } from '../../../system-db/entities/user.entity';

const makeSubRepo = () => ({
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
});
const makeUserRepo = () => ({ update: jest.fn() });

async function buildModule() {
  const m = await Test.createTestingModule({
    providers: [
      SubscriptionsService,
      { provide: getRepositoryToken(Subscription), useValue: makeSubRepo() },
      { provide: getRepositoryToken(User),         useValue: makeUserRepo() },
    ],
  }).compile();
  return {
    service:  m.get(SubscriptionsService),
    subRepo:  m.get(getRepositoryToken(Subscription)),
    userRepo: m.get(getRepositoryToken(User)),
  };
}

describe('SubscriptionsService', () => {
  // ── findByUser ────────────────────────────────────────────────────────────
  describe('findByUser', () => {
    it('returns subscriptions sorted by createdAt DESC', async () => {
      const { service, subRepo } = await buildModule();
      const subs = [{ id: 's1' }, { id: 's2' }] as Subscription[];
      subRepo.find.mockResolvedValue(subs);

      const result = await service.findByUser('u1');
      expect(result).toEqual(subs);
      expect(subRepo.find).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        order: { createdAt: 'DESC' },
      });
    });
  });

  // ── create ────────────────────────────────────────────────────────────────
  describe('create', () => {
    it('creates monthly subscription with correct amount and expiry (+30 days)', async () => {
      const { service, subRepo } = await buildModule();
      const created = { id: 's1', planType: SubscriptionPlanType.MONTHLY, amount: PLAN_AMOUNTS.monthly };
      subRepo.create.mockReturnValue(created);
      subRepo.save.mockResolvedValue(created);

      const result = await service.create('u1', {
        planType: SubscriptionPlanType.MONTHLY,
        paymentMethod: 'sepay',
      } as any);

      expect(subRepo.create).toHaveBeenCalledWith(expect.objectContaining({
        planType: SubscriptionPlanType.MONTHLY,
        amount: PLAN_AMOUNTS[SubscriptionPlanType.MONTHLY],
        status: SubscriptionStatus.PENDING,
        paymentMethod: 'sepay',
      }));

      // expiresAt should be ~30 days after startedAt
      const call = subRepo.create.mock.calls[0][0];
      const diff = Math.round(
        (call.expiresAt.getTime() - call.startedAt.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(diff).toBe(30);
      expect(result).toEqual(created);
    });

    it('creates quarterly subscription with +90 days expiry', async () => {
      const { service, subRepo } = await buildModule();
      subRepo.create.mockReturnValue({});
      subRepo.save.mockResolvedValue({});

      await service.create('u1', { planType: SubscriptionPlanType.QUARTERLY, paymentMethod: 'momo' } as any);

      const call = subRepo.create.mock.calls[0][0];
      const diff = Math.round(
        (call.expiresAt.getTime() - call.startedAt.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(diff).toBe(90);
    });

    it('creates yearly subscription with +365 days expiry', async () => {
      const { service, subRepo } = await buildModule();
      subRepo.create.mockReturnValue({});
      subRepo.save.mockResolvedValue({});

      await service.create('u1', { planType: SubscriptionPlanType.YEARLY, paymentMethod: 'zalopay' } as any);

      const call = subRepo.create.mock.calls[0][0];
      const diff = Math.round(
        (call.expiresAt.getTime() - call.startedAt.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(diff).toBe(365);
    });
  });

  // ── activateFromWebhook ───────────────────────────────────────────────────
  describe('activateFromWebhook', () => {
    it('does nothing when subscription not found', async () => {
      const { service, subRepo, userRepo } = await buildModule();
      subRepo.findOne.mockResolvedValue(null);

      await service.activateFromWebhook('ref-001');
      expect(subRepo.update).not.toHaveBeenCalled();
      expect(userRepo.update).not.toHaveBeenCalled();
    });

    it('does nothing when subscription is not PENDING', async () => {
      const { service, subRepo, userRepo } = await buildModule();
      subRepo.findOne.mockResolvedValue({
        id: 's1', userId: 'u1', status: SubscriptionStatus.ACTIVE,
      });

      await service.activateFromWebhook('ref-001');
      expect(subRepo.update).not.toHaveBeenCalled();
      expect(userRepo.update).not.toHaveBeenCalled();
    });

    it('activates subscription and upgrades user plan', async () => {
      const { service, subRepo, userRepo } = await buildModule();
      const expiresAt = new Date('2025-12-31');
      subRepo.findOne.mockResolvedValue({
        id: 's1', userId: 'u1', status: SubscriptionStatus.PENDING, expiresAt,
      });
      subRepo.update.mockResolvedValue(undefined);
      userRepo.update.mockResolvedValue(undefined);

      await service.activateFromWebhook('ref-001');
      expect(subRepo.update).toHaveBeenCalledWith('s1', { status: SubscriptionStatus.ACTIVE });
      expect(userRepo.update).toHaveBeenCalledWith('u1', { plan: PlanType.PRO, planExpiresAt: expiresAt });
    });
  });
});
