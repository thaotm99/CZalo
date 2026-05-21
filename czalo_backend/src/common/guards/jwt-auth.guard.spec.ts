import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

function makeContext(isPublic: boolean | undefined, handlerMeta?: boolean) {
  return {
    getHandler: () => ({}),
    getClass:   () => ({}),
    // used by AuthGuard('jwt') internally
    switchToHttp: () => ({
      getRequest: () => ({}),
    }),
    _isPublic: isPublic,
    _handlerMeta: handlerMeta,
  } as any;
}

function makeReflector(value: boolean | undefined): Reflector {
  return {
    getAllAndOverride: jest.fn().mockReturnValue(value),
  } as any;
}

describe('JwtAuthGuard', () => {
  // ── @Public() bypass ───────────────────────────────────────────────────────
  describe('canActivate', () => {
    it('returns true without calling super when route is @Public()', () => {
      const reflector = makeReflector(true);
      const guard = new JwtAuthGuard(reflector);

      const result = guard.canActivate(makeContext(true));
      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith(IS_PUBLIC_KEY, expect.any(Array));
    });

    it('delegates to JWT AuthGuard when route is not @Public()', () => {
      const reflector = makeReflector(false);
      const guard = new JwtAuthGuard(reflector);
      // super.canActivate() will attempt passport validation — mock it
      const superActivate = jest
        .spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate')
        .mockReturnValue(true as any);

      guard.canActivate(makeContext(false));
      expect(superActivate).toHaveBeenCalled();
      superActivate.mockRestore();
    });
  });

  // ── handleRequest ──────────────────────────────────────────────────────────
  describe('handleRequest', () => {
    it('returns the user when no error and user is present', () => {
      const guard = new JwtAuthGuard(makeReflector(false));
      const user = { id: 'u1', phone: '0912345678' };
      expect(guard.handleRequest(null, user)).toBe(user);
    });

    it('throws UnauthorizedException when user is null', () => {
      const guard = new JwtAuthGuard(makeReflector(false));
      expect(() => guard.handleRequest(null, null)).toThrow(UnauthorizedException);
    });

    it('rethrows the original error when err is provided', () => {
      const guard = new JwtAuthGuard(makeReflector(false));
      const err = new UnauthorizedException('Token expired');
      expect(() => guard.handleRequest(err, null)).toThrow(err);
    });

    it('throws UnauthorizedException when user is undefined', () => {
      const guard = new JwtAuthGuard(makeReflector(false));
      expect(() => guard.handleRequest(null, undefined)).toThrow(UnauthorizedException);
    });
  });
});
