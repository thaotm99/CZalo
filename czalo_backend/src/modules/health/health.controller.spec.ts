import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { HealthController } from './health.controller';

async function buildModule(queryImpl: () => Promise<unknown>) {
  const m = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [{
      provide:  getDataSourceToken(),
      useValue: { query: jest.fn().mockImplementation(queryImpl) },
    }],
  }).compile();
  return m.get(HealthController);
}

describe('HealthController', () => {
  describe('check', () => {
    it('returns ok status when DB responds', async () => {
      const ctrl = await buildModule(() => Promise.resolve([{ '?column?': 1 }]));
      const result = await ctrl.check();

      expect(result.status).toBe('ok');
      expect(result.database).toBe('connected');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });

    it('returns error status when DB query throws', async () => {
      const ctrl = await buildModule(() => Promise.reject(new Error('ECONNREFUSED')));
      const result = await ctrl.check();

      expect(result.status).toBe('error');
      expect(result.database).toBe('error');
    });

    it('includes a valid ISO timestamp', async () => {
      const ctrl = await buildModule(() => Promise.resolve([]));
      const result = await ctrl.check();
      expect(() => new Date(result.timestamp)).not.toThrow();
    });

    it('includes integer uptime', async () => {
      const ctrl = await buildModule(() => Promise.resolve([]));
      const result = await ctrl.check();
      expect(Number.isInteger(result.uptime)).toBe(true);
    });
  });
});
