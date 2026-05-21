import * as request from 'supertest';
import * as crypto from 'crypto';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

describe('Subscriptions (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateTables(app);
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ phone: '0906000001', password: 'Password123!', displayName: 'Sub Tester' });
    accessToken = res.body.data.accessToken;
  });

  describe('POST /api/v1/subscriptions', () => {
    it('201 — creates pending subscription', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/subscriptions')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ planType: 'monthly' })
        .expect(201);

      expect(res.body.data.planType).toBe('monthly');
      expect(res.body.data.status).toBe('pending');
    });

    it('400 — invalid planType', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subscriptions')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ planType: 'invalid_plan' })
        .expect(400);
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subscriptions')
        .send({ planType: 'monthly' })
        .expect(401);
    });
  });

  describe('GET /api/v1/subscriptions', () => {
    it('200 — returns subscription list', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subscriptions')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ planType: 'monthly' });

      const res = await request(app.getHttpServer())
        .get('/api/v1/subscriptions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('POST /api/v1/subscriptions/webhook/sepay', () => {
    it('400 — invalid HMAC signature is rejected', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subscriptions/webhook/sepay')
        .set('x-sepay-signature', 'bad_signature_value')
        .send({ amount: 99000, reference: 'REF001' })
        .expect(400);
    });

    it('200 — valid SePay HMAC passes signature check', async () => {
      const secret = process.env.SEPAY_WEBHOOK_SECRET || 'test_sepay_secret';
      const body = JSON.stringify({ amount: 99000, reference: 'REF_VALID_001' });
      const sig = crypto.createHmac('sha256', secret).update(body).digest('hex');

      const res = await request(app.getHttpServer())
        .post('/api/v1/subscriptions/webhook/sepay')
        .set('x-sepay-signature', sig)
        .set('Content-Type', 'application/json')
        .send(body);

      // Signature check passed — service returns 200 (activateFromWebhook returns void → data: null)
      expect(res.status).toBe(200);
    });

    it('400 — missing signature header', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subscriptions/webhook/sepay')
        .send({ amount: 99000 })
        .expect(400);
    });
  });
});
