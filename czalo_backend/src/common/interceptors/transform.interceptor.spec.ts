import { of } from 'rxjs';
import { TransformInterceptor } from './transform.interceptor';

function makeContext(statusCode: number) {
  return {
    switchToHttp: () => ({
      getResponse: () => ({ statusCode }),
    }),
  } as any;
}

function makeHandler(value: unknown) {
  return { handle: () => of(value) } as any;
}

async function intercept(statusCode: number, value: unknown) {
  const interceptor = new TransformInterceptor();
  const obs = interceptor.intercept(makeContext(statusCode), makeHandler(value));
  return new Promise((resolve) => obs.subscribe(resolve));
}

describe('TransformInterceptor', () => {
  it('wraps response in standard envelope', async () => {
    const result: any = await intercept(200, { id: '1' });
    expect(result).toEqual({ statusCode: 200, message: 'success', data: { id: '1' } });
  });

  it('uses the response status code from context', async () => {
    const result: any = await intercept(201, { created: true });
    expect(result.statusCode).toBe(201);
  });

  it('sets data to null when handler returns undefined', async () => {
    const result: any = await intercept(200, undefined);
    expect(result.data).toBeNull();
  });

  it('sets data to null when handler returns null', async () => {
    const result: any = await intercept(200, null);
    expect(result.data).toBeNull();
  });

  it('passes array data through unchanged', async () => {
    const items = [{ id: '1' }, { id: '2' }];
    const result: any = await intercept(200, items);
    expect(result.data).toEqual(items);
  });

  it('always sets message to "success"', async () => {
    const result: any = await intercept(404, null);
    expect(result.message).toBe('success');
  });
});
