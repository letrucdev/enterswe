import http from 'k6/http';
import { check } from 'k6';

const API = __ENV.BASE_URL || 'http://localhost:3055';

// #region script
export const options = {
  vus: 2,
  iterations: 20,
  thresholds: { http_req_duration: ['p(95)<100'], http_req_failed: ['rate==0'] },
};

export default function () {
  const response = http.get(`${API}/menu`);
  check(response, { 'has a menu': ({ status }) => status === 200 });
}
// #endregion script
