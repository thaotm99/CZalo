import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

describe('Push Tokens (e2e)', () => {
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
      .send({ phone: '0907000001', password: 'Password123!', displayName: 'Push Tester' });
    accessToken = res.body.data.accessToken;
  });

  describe('PUT /api/v1/push-tokens', () => {
    it('200 — upserts android FCM token', async () => {
      const res = await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm_android_token_abc123', platform: 'android' })
        .expect(200);

      expect(res.body.data.platform).toBe('android');
    });

    it('200 — upserts iOS APNs token', async () => {
      const res = await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'apns_ios_token_xyz789', platform: 'ios' })
        .expect(200);

      expect(res.body.data.platform).toBe('ios');
    });

    it('200 — second upsert for same platform updates token', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm_old_token', platform: 'android' });

      const res = await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm_new_token', platform: 'android' })
        .expect(200);

      expect(res.body.data.token).toBe('fcm_new_token');
    });

    it('400 — invalid platform', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'some_token', platform: 'windows' })
        .expect(400);
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/push-tokens')
        .send({ token: 'some_token', platform: 'android' })
        .expect(401);
    });
  });
});
