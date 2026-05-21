import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, truncateTables } from '../helpers/app.helper';

const makeMessage = (content = 'Cho tôi chở hàng không?') => ({
  content,
  matched: true,
  matchedKeywords: ['chở hàng'],
  receivedAt: new Date().toISOString(),
  senderName: 'Nguyen A',
});

describe('Messages (e2e)', () => {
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
      .send({ phone: '0905000001', password: 'Password123!', displayName: 'Message Tester' });
    accessToken = res.body.data.accessToken;
  });

  describe('POST /api/v1/messages', () => {
    it('201 — creates a message', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(makeMessage())
        .expect(201);

      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.content).toBe('Cho tôi chở hàng không?');
    });

    it('400 — missing content', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ matched: true, receivedAt: new Date().toISOString() })
        .expect(400);
    });

    it('401 — no token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/messages')
        .send(makeMessage())
        .expect(401);
    });
  });

  describe('GET /api/v1/messages', () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(makeMessage('Message 1'));
      await request(app.getHttpServer())
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...makeMessage('Message 2'), matched: false, matchedKeywords: [] });
    });

    it('200 — returns paginated messages', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // MessagesService.findAll returns { items, total, page, limit, pages }
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data.total).toBeGreaterThanOrEqual(2);
    });

    it('200 — empty items for new user', async () => {
      await truncateTables(app);
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ phone: '0905000002', password: 'Password123!', displayName: 'Empty Tester' });
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '0905000002', password: 'Password123!' });
      const newToken = loginRes.body.data.accessToken;

      const res = await request(app.getHttpServer())
        .get('/api/v1/messages')
        .set('Authorization', `Bearer ${newToken}`)
        .expect(200);

      expect(res.body.data.items.length).toBe(0);
      expect(res.body.data.total).toBe(0);
    });
  });

  describe('PATCH /api/v1/messages/:id/status', () => {
    it('200 — updates message status to accepted', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(makeMessage())
        .expect(201);

      const msgId = createRes.body.data.id;

      const res = await request(app.getHttpServer())
        .patch(`/api/v1/messages/${msgId}/status`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ status: 'accepted' })
        .expect(200);

      expect(res.body.data.status).toBe('accepted');
    });
  });
});
