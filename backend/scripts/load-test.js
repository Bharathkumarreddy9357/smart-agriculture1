import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 100,
  duration: '1m',
  thresholds: {
    http_req_failed: ['rate<0.05'], // failure rate < 5%
    http_req_duration: ['p(95)<1500'], // 95% of requests must complete under 1.5s
  },
};

export default function () {
  const baseUrl = __ENV.BACKEND_URL || 'http://localhost:5000/api';
  
  // Simulated request distribution across endpoints
  const res1 = http.get(`${baseUrl}/equipment`);
  check(res1, { 'status is 200': (r) => r.status === 200 });

  const res2 = http.get(`${baseUrl}/recommendations?cropType=Wheat&acres=15&lat=17.385&lng=78.486`);
  check(res2, { 'status is 200': (r) => r.status === 200 });

  sleep(0.5);
}
