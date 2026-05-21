import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m',  target: 10 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    // bcrypt 12 rounds ~200-400ms — p95 500ms accounts for that
    http_req_duration: ['p(95)<500'],
    http_req_failed:   ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/api/v1';

export default function () {
  const res = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ phone: __ENV.TEST_PHONE || '0901234567', password: __ENV.TEST_PASS || 'Password123!' }),
    { headers: { 'Content-Type': 'application/json' } },
  );

  check(res, {
    'status 200 or 401': (r) => r.status === 200 || r.status === 401,
  });

  sleep(1);
}
