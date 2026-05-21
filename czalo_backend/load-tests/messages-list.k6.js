import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '1m',
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed:   ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/api/v1';
// Provide a valid JWT: JWT_TOKEN=<token> k6 run load-tests/messages-list.k6.js
const TOKEN = __ENV.JWT_TOKEN || '';

export default function () {
  const res = http.get(`${BASE_URL}/messages?limit=20`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });

  check(res, {
    'status 200': (r) => r.status === 200,
    'has data': (r) => JSON.parse(r.body).data !== undefined,
  });

  sleep(0.5);
}
