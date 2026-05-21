---
name: czalo-backend-patterns
description: Architecture patterns and recurring gotchas in czalo_backend NestJS project
metadata:
  type: project
---

All HTTP responses are wrapped by TransformInterceptor into `{ statusCode, message, data }`. E2E tests must assert `res.body.data.*`, not `res.body.*` directly.

**Why:** TransformInterceptor is registered globally in both main.ts and createTestApp(). Health endpoint is NOT exempt — it returns a plain object which gets wrapped.

**How to apply:** Any time tests or new endpoints check response shapes, always account for the `data` wrapper.

---

UserSettings entity has: `listening`, `autoAccept`, `autoReplyTemplate`, `voiceOn`, `voiceSpeed`, `noticeDuration`, `fontSize`, `noticeStyle`, `voiceIndicatorStyle`, `accentColor`. There is NO `filterEnabled` field.

**Why:** Field mismatch causes 400 (forbidNonWhitelisted) on PATCH and undefined on GET.

---

MessagesService.findAll returns a paginated object `{ items, total, page, limit, pages }`, NOT a plain array. E2E tests must use `res.body.data.items` not `res.body.data`.

---

AuthController has `@Throttle({ default: { ttl: 60_000, limit: 5 } })` at class level (5 req/min per IP). E2E tests that spin up a single app instance and make many sequential auth requests will hit 429 after 5 requests. Fix: add `@SkipThrottle()` to routes or override throttler in test module.

---

User entity has NO `select: false` or `@Exclude` on `passwordHash`. JwtStrategy.validate does a plain findOne returning all columns including passwordHash. GET /users/me leaks the bcrypt hash. Fix: add `select: false` to the `@Column` definition or use `ClassSerializerInterceptor` + `@Exclude`.
