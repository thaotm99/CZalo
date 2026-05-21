import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

// Base payload — every register needs displayName per RegisterDto
const makeUser = (suffix: string) => ({
  phone: `090${suffix}`,
  password: 'Password123!',
  displayName: `Driver ${suffix}`,
});

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateTables(app);
  });

  // ─── Register ───────────────────────────────────────────────────────────────

  describe('POST /api/v1/auth/register', () => {
    it('201 — creates user and returns tokens', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(makeUser('1000001'))
        .expect(201);

      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
    });

    it('409 — duplicate phone', async () => {
      const user = makeUser('1000002');
      await request(app.getHttpServer()).post('/api/v1/auth/register').send(user).expect(201);
      await request(app.getHttpServer()).post('/api/v1/auth/register').send(user).expect(409);
    });

    it('400 — invalid phone format', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ phone: 'not-a-phone', password: 'Password123!', displayName: 'Test' })
        .expect(400);
    });

    it('400 — missing displayName', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ phone: '0901000003', password: 'Password123!' })
        .expect(400);
    });
  });

  // ─── Login ───────────────────────────────────────────────────────────────────

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(makeUser('1000010'));
    });

    it('200 — returns tokens', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '0901000010', password: 'Password123!' })
        .expect(200);

      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('401 — wrong password', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '0901000010', password: 'WrongPass!' })
        .expect(401);
    });

    it('401 — unknown phone', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '0909999999', password: 'Password123!' })
        .expect(401);
    });
  });

  // ─── Refresh ─────────────────────────────────────────────────────────────────

  describe('POST /api/v1/auth/refresh', () => {
    it('200 — issues new access token', async () => {
      const regRes = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(makeUser('1000020'))
        .expect(201);

      const { refreshToken } = regRes.body.data;
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(res.body.data.accessToken).toBeDefined();
    });

    it('401 — garbage token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'garbage.token.here' })
        .expect(401);
    });
  });

  // ─── Zalo Link ───────────────────────────────────────────────────────────────

  describe('POST /api/v1/auth/zalo-link', () => {
    let accessToken: string;

    beforeEach(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(makeUser('1000030'));
      accessToken = res.body.data.accessToken;
    });

    it('201 — links Zalo account', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/zalo-link')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ zaloUserId: 'zalo_abc123', accessToken: 'zalo_at', refreshToken: 'zalo_rt' })
        .expect(201);
    });

    it('401 — no bearer token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/zalo-link')
        .send({ zaloUserId: 'zalo_abc123', accessToken: 'zalo_at' })
        .expect(401);
    });
  });

  // ─── Zalo Unlink ─────────────────────────────────────────────────────────────

  describe('DELETE /api/v1/auth/zalo-link', () => {
    let accessToken: string;

    beforeEach(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(makeUser('1000040'));
      accessToken = res.body.data.accessToken;

      await request(app.getHttpServer())
        .post('/api/v1/auth/zalo-link')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ zaloUserId: 'zalo_xyz', accessToken: 'zalo_at', refreshToken: 'zalo_rt' });
    });

    it('200 — unlinks Zalo', async () => {
      await request(app.getHttpServer())
        .delete('/api/v1/auth/zalo-link')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });

    it('401 — no bearer token', async () => {
      await request(app.getHttpServer())
        .delete('/api/v1/auth/zalo-link')
        .expect(401);
    });
  });
});
