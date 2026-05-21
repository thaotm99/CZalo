import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

function makeHost(method = 'GET', url = '/test') {
  const json = jest.fn();
  const res  = { status: jest.fn().mockReturnValue({ json }) };
  const req  = { method, url };
  return {
    json,
    res,
    host: {
      switchToHttp: () => ({
        getResponse: () => res,
        getRequest:  () => req,
      }),
    } as any,
  };
}

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  it('returns correct status code and JSON shape', () => {
    const { host, res, json } = makeHost();
    filter.catch(new HttpException('Not found', HttpStatus.NOT_FOUND), host);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      statusCode: 404,
      message:    'Not found',
      path:       '/test',
      timestamp:  expect.any(String),
    }));
  });

  it('extracts message from object response body', () => {
    const { host, json } = makeHost();
    const body = { message: 'Validation failed', error: 'Bad Request', statusCode: 400 };
    filter.catch(new HttpException(body, HttpStatus.BAD_REQUEST), host);

    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Validation failed',
    }));
  });

  it('returns first item when message is an array', () => {
    const { host, json } = makeHost();
    const body = { message: ['phone must be a phone number', 'password is too short'] };
    filter.catch(new HttpException(body, HttpStatus.BAD_REQUEST), host);

    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'phone must be a phone number',
    }));
  });

  it('includes error name from exception', () => {
    const { host, json } = makeHost();
    const ex = new HttpException('Conflict', HttpStatus.CONFLICT);
    filter.catch(ex, host);

    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      error: ex.name,
    }));
  });

  it('reflects the request path in the response', () => {
    const { host, json } = makeHost('POST', '/auth/login');
    filter.catch(new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED), host);

    expect(json).toHaveBeenCalledWith(expect.objectContaining({ path: '/auth/login' }));
  });

  it('returns a valid ISO timestamp', () => {
    const { host, json } = makeHost();
    filter.catch(new HttpException('Error', HttpStatus.INTERNAL_SERVER_ERROR), host);

    const { timestamp } = (json.mock.calls[0] as any)[0];
    expect(() => new Date(timestamp)).not.toThrow();
    expect(new Date(timestamp).toISOString()).toBe(timestamp);
  });
});
