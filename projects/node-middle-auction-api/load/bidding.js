import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
import { Counter } from 'k6/metrics';

const API = `${__ENV.BASE_URL || 'http://localhost:8080'}/api/v1`;
const { auctions, bidders } = JSON.parse(open('./seed.json'));

const accepted = new Counter('bids_accepted');
// Losing against somebody faster is a correct answer, not a failure.
http.setResponseCallback(http.expectedStatuses(200, 201, 409));

// #region scenarios
// Arrival rate: a slow answer does not slow down the requests after it, as with real users.
export const options = {
  scenarios: {
    readers: { executor: 'constant-arrival-rate', exec: 'read', rate: 200, duration: '40s', preAllocatedVUs: 50, maxVUs: 300 },
    bidders: { executor: 'constant-arrival-rate', exec: 'bid', rate: 50, duration: '40s', preAllocatedVUs: 50, maxVUs: 200 },
  },
  thresholds: {
    'http_req_duration{scenario:readers}': ['p(95)<100'],
    'http_req_duration{scenario:bidders,name:bid}': ['p(95)<300'],
    http_req_failed: ['rate==0'],
    dropped_iterations: ['count==0'],
  },
};
// #endregion scenarios

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function read() {
  const id = pick(auctions);
  const path = pick([`/auctions/${id}`, `/auctions/${id}`, `/auctions/${id}/bids`, '/auctions?phase=LIVE']);
  http.get(API + path, { tags: { name: 'read' } });
}

export function bid() {
  // Everybody in turn: 50 bids a second from 100 people stay below the limit of each person.
  const bidder = bidders[exec.scenario.iterationInTest % bidders.length];
  const id = pick(auctions);
  const { minimumNextBid } = http.get(`${API}/auctions/${id}`, { tags: { name: 'price' } }).json();
  const response = http.post(`${API}/auctions/${id}/bids`, JSON.stringify({ amount: minimumNextBid }), {
    headers: { Authorization: `Bearer ${bidder}`, 'Content-Type': 'application/json', 'Idempotency-Key': uuid() },
    tags: { name: 'bid' },
  });
  check(response, { 'accepted or outbid': ({ status }) => status === 201 || status === 409 });
  accepted.add(response.status === 201 ? 1 : 0);
}

const uuid = () => crypto.randomUUID();
