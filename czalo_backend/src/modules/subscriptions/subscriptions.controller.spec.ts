import { Test } from '@nestjs/testing';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { WebhookVerifierService } from './webhook-verifier.service';
import { SubscriptionPlanType } from '../../../system-db/entities/subscription.entity';

const makeSubService = () => ({
  findByUser:          jest.fn(),
  create:              jest.fn(),
  activateFromWebhook: jest.fn(),
});
const makeVerifier = () => ({ verify: jest.fn() });

async function buildModule() {
  const m = await Test.createTestingModule({
    controllers: [SubscriptionsController],
    providers: [
      { provide: SubscriptionsService,  useValue: makeSubService() },
      { provide: WebhookVerifierService, useValue: makeVerifier() },
    ],
  }).compile();
  return {
    ctrl:     m.get(SubscriptionsController),
    subSvc:   m.get(SubscriptionsService),
    verifier: m.get(WebhookVerifierService),
  };
}

const user = { id: 'u1' } as any;

describe('SubscriptionsController', () => {
  describe('getAll', () => {
    it('returns subscriptions for current user', async () => {
      const { ctrl, subSvc } = await buildModule();
      const subs = [{ id: 's1' }];
      (subSvc.findByUser as jest.Mock).mockResolvedValue(subs);
      const result = await ctrl.getAll(user);
      expect(subSvc.findByUser).toHaveBeenCalledWith('u1');
      expect(result).toEqual(subs);
    });
  });

  describe('create', () => {
    it('creates subscription for current user', async () => {
      const { ctrl, subSvc } = await buildModule();
      const dto = { planType: SubscriptionPlanType.MONTHLY, paymentMethod: 'sepay' } as any;
      const sub = { id: 's1', userId: 'u1', ...dto };
      (subSvc.create as jest.Mock).mockResolvedValue(sub);
      const result = await ctrl.create(user, dto);
      expect(subSvc.create).toHaveBeenCalledWith('u1', dto);
      expect(result).toEqual(sub);
    });
  });

  // ── webhook reference extraction ──────────────────────────────────────────
  describe('webhook', () => {
    function makeReq(headers = {}, rawBody = Buffer.from('{}')) {
      return { headers, rawBody } as any;
    }

    it('extracts reference from body.reference (SePay format)', async () => {
      const { ctrl, subSvc, verifier } = await buildModule();
      (verifier.verify as jest.Mock).mockReturnValue(undefined);
      (subSvc.activateFromWebhook as jest.Mock).mockResolvedValue(undefined);

      const body = { reference: 'REF-001' };
      await ctrl.webhook('sepay', makeReq(), body);
      expect(subSvc.activateFromWebhook).toHaveBeenCalledWith('REF-001');
    });

    it('extracts reference from partnerCode + orderId (MoMo format)', async () => {
      const { ctrl, subSvc, verifier } = await buildModule();
      (verifier.verify as jest.Mock).mockReturnValue(undefined);
      (subSvc.activateFromWebhook as jest.Mock).mockResolvedValue(undefined);

      const body = { partnerCode: 'MOMO', orderId: 'ORD-123' };
      await ctrl.webhook('momo', makeReq(), body);
      expect(subSvc.activateFromWebhook).toHaveBeenCalledWith('MOMOORD-123');
    });

    it('uses empty string when no reference fields present', async () => {
      const { ctrl, subSvc, verifier } = await buildModule();
      (verifier.verify as jest.Mock).mockReturnValue(undefined);
      (subSvc.activateFromWebhook as jest.Mock).mockResolvedValue(undefined);

      await ctrl.webhook('zalopay', makeReq(), {});
      expect(subSvc.activateFromWebhook).toHaveBeenCalledWith('');
    });

    it('calls verifier with provider, headers, and raw body', async () => {
      const { ctrl, subSvc, verifier } = await buildModule();
      (verifier.verify as jest.Mock).mockReturnValue(undefined);
      (subSvc.activateFromWebhook as jest.Mock).mockResolvedValue(undefined);
      const rawBody = Buffer.from('{"reference":"R1"}');
      const headers = { 'x-sepay-signature': 'abc123' };

      await ctrl.webhook('sepay', makeReq(headers, rawBody), { reference: 'R1' });
      expect(verifier.verify).toHaveBeenCalledWith('sepay', headers, rawBody);
    });
  });
});
