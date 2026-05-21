import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

describe('Users (e2e)', () => {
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
      .send({ phone: '0902000001', password: 'Password123!', displayName: 'Driver Test' });
    accessToken = res.body.data.accessToken;
  });

  describe('GET /api/v1/users/me', () => {
    it('200 — returns user without passwordHash', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.phone).toBe('0902000001');
      expect(res.body.data.displayName).toBe('Driver Test');
      expect(res.body.data.passwordHash).toBeUndefined();
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);
    });
  });

  describe('PATCH /api/v1/users/me', () => {
    it('200 — updates displayName', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ displayName: 'New Name' })
        .expect(200);

      expect(res.body.data.displayName).toBe('New Name');
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/users/me')
        .send({ displayName: 'Test' })
        .expect(401);
    });
  });
});
