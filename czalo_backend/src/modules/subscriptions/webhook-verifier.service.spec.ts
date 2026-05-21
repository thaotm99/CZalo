import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { WebhookVerifierService } from './webhook-verifier.service';

function makeHmac(secret: string, body: Buffer): string {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

async function buildModule(config: Record<string, string> = {}) {
  const m = await Test.createTestingModule({
    providers: [
      WebhookVerifierService,
      {
        provide: ConfigService,
        useValue: { get: jest.fn((key: string) => config[key]) },
      },
    ],
  }).compile();
  return m.get(WebhookVerifierService);
}

describe('WebhookVerifierService', () => {
  const body = Buffer.from('{"amount":99000}');

  // ── SePay ─────────────────────────────────────────────────────────────────
  describe('verify — sepay', () => {
    it('passes with valid x-sepay-signature', async () => {
      const secret = 'sepay-secret';
      const service = await buildModule({ SEPAY_WEBHOOK_SECRET: secret });
      const sig = makeHmac(secret, body);
      expect(() => service.verify('sepay', { 'x-sepay-signature': sig }, body)).not.toThrow();
    });

    it('passes with fallback x-signature header', async () => {
      const secret = 'sepay-secret';
      const service = await buildModule({ SEPAY_WEBHOOK_SECRET: secret });
      const sig = makeHmac(secret, body);
      expect(() => service.verify('sepay', { 'x-signature': sig }, body)).not.toThrow();
    });

    it('throws BadRequestException for invalid signature', async () => {
      const service = await buildModule({ SEPAY_WEBHOOK_SECRET: 'sepay-secret' });
      expect(() =>
        service.verify('sepay', { 'x-sepay-signature': 'badhex' }, body),
      ).toThrow(BadRequestException);
    });

    it('throws BadRequestException when secret not configured', async () => {
      const service = await buildModule({});
      expect(() =>
        service.verify('sepay', { 'x-sepay-signature': 'any' }, body),
      ).toThrow(BadRequestException);
    });

    it('throws BadRequestException when signature header missing', async () => {
      const service = await buildModule({ SEPAY_WEBHOOK_SECRET: 'secret' });
      expect(() => service.verify('sepay', {}, body)).toThrow(BadRequestException);
    });
  });

  // ── MoMo ──────────────────────────────────────────────────────────────────
  describe('verify — momo', () => {
    it('passes with valid x-momo-signature', async () => {
      const secret = 'momo-secret';
      const service = await buildModule({ MOMO_WEBHOOK_SECRET: secret });
      const sig = makeHmac(secret, body);
      expect(() => service.verify('momo', { 'x-momo-signature': sig }, body)).not.toThrow();
    });

    it('throws for wrong signature', async () => {
      const service = await buildModule({ MOMO_WEBHOOK_SECRET: 'momo-secret' });
      expect(() =>
        service.verify('momo', { 'x-momo-signature': 'wrong' }, body),
      ).toThrow(BadRequestException);
    });
  });

  // ── ZaloPay ───────────────────────────────────────────────────────────────
  describe('verify — zalopay', () => {
    it('passes with valid x-zalopay-mac', async () => {
      const secret = 'zalopay-key2';
      const service = await buildModule({ ZALOPAY_KEY2: secret });
      const sig = makeHmac(secret, body);
      expect(() => service.verify('zalopay', { 'x-zalopay-mac': sig }, body)).not.toThrow();
    });

    it('passes with fallback x-signature when x-zalopay-mac absent', async () => {
      const secret = 'zalopay-key2';
      const service = await buildModule({ ZALOPAY_KEY2: secret });
      const sig = makeHmac(secret, body);
      expect(() => service.verify('zalopay', { 'x-signature': sig }, body)).not.toThrow();
    });

    it('throws for missing header', async () => {
      const service = await buildModule({ ZALOPAY_KEY2: 'key' });
      expect(() => service.verify('zalopay', {}, body)).toThrow(BadRequestException);
    });
  });

  // ── Unknown provider ──────────────────────────────────────────────────────
  describe('verify — unknown provider', () => {
    it('does not throw for unknown provider (warns and skips)', async () => {
      const service = await buildModule({});
      expect(() => service.verify('stripe', {}, body)).not.toThrow();
    });
  });

  // ── Array headers ─────────────────────────────────────────────────────────
  describe('array header values', () => {
    it('uses first value when header is an array', async () => {
      const secret = 'sepay-secret';
      const service = await buildModule({ SEPAY_WEBHOOK_SECRET: secret });
      const sig = makeHmac(secret, body);
      expect(() =>
        service.verify('sepay', { 'x-sepay-signature': [sig, 'ignored'] }, body),
      ).not.toThrow();
    });
  });
});
