import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

describe('Keywords (e2e)', () => {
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
      .send({ phone: '0904000001', password: 'Password123!', displayName: 'Keyword Tester' });
    accessToken = res.body.data.accessToken;
  });

  describe('POST /api/v1/keywords', () => {
    it('201 — creates a filter keyword', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'chở hàng', type: 'filter' })
        .expect(201);

      expect(res.body.data.keyword).toBe('chở hàng');
      expect(res.body.data.type).toBe('filter');
    });

    it('201 — creates a hide keyword', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'spam', type: 'hide' })
        .expect(201);

      expect(res.body.data.type).toBe('hide');
    });

    it('400 — invalid type', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'test', type: 'invalid' })
        .expect(400);
    });
  });

  describe('GET /api/v1/keywords', () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'từ khóa lọc', type: 'filter' });
      await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'từ khóa ẩn', type: 'hide' });
    });

    it('200 — lists all keywords', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.length).toBe(2);
    });

    it('200 — filters by type=filter', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/keywords?type=filter')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.every((k: any) => k.type === 'filter')).toBe(true);
    });

    it('200 — filters by type=hide', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/keywords?type=hide')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.every((k: any) => k.type === 'hide')).toBe(true);
    });
  });

  describe('PUT /api/v1/keywords/bulk', () => {
    it('200 — bulk replaces all filter keywords', async () => {
      // Seed one first
      await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'old keyword', type: 'filter' });

      const res = await request(app.getHttpServer())
        .put('/api/v1/keywords/bulk')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ type: 'filter', keywords: ['keyword A', 'keyword B', 'keyword C'] })
        .expect(200);

      expect(res.body.data.length).toBe(3);

      // Verify old keyword is gone
      const listRes = await request(app.getHttpServer())
        .get('/api/v1/keywords?type=filter')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(listRes.body.data.every((k: any) => k.keyword !== 'old keyword')).toBe(true);
    });
  });

  describe('DELETE /api/v1/keywords/:id', () => {
    it('204 — removes keyword', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ keyword: 'to delete', type: 'hide' })
        .expect(201);

      await request(app.getHttpServer())
        .delete(`/api/v1/keywords/${createRes.body.data.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);

      // Verify it's gone
      const listRes = await request(app.getHttpServer())
        .get('/api/v1/keywords')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(listRes.body.data.find((k: any) => k.id === createRes.body.data.id)).toBeUndefined();
    });
  });
});
