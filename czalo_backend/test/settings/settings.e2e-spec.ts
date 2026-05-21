import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

describe('Settings (e2e)', () => {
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
      .send({ phone: '0903000001', password: 'Password123!', displayName: 'Settings Tester' });
    accessToken = res.body.data.accessToken;
  });

  describe('GET /api/v1/settings', () => {
    it('200 — returns default settings created at registration', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data).toHaveProperty('listening');
      expect(res.body.data).toHaveProperty('noticeStyle');
      expect(res.body.data).toHaveProperty('voiceOn');
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer()).get('/api/v1/settings').expect(401);
    });
  });

  describe('PATCH /api/v1/settings', () => {
    it('200 — updates listening field', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ listening: false })
        .expect(200);

      expect(res.body.data.listening).toBe(false);
    });

    it('200 — partial update leaves other fields unchanged', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ listening: false });

      const getRes = await request(app.getHttpServer())
        .get('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(getRes.body.data.listening).toBe(false);
      expect(getRes.body.data.noticeStyle).toBeDefined();
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/settings')
        .send({ listening: false })
        .expect(401);
    });
  });
});
