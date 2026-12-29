/**
 * Prepares a load test: an identity provider that signs tokens for 100 bidders, 10 running auctions and all deposits.
 * Keep it running during the test. Start the application with OIDC_ISSUER=http://localhost:9100/realms/auction first.
 */
import { createHmac, createSign, generateKeyPairSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const API = `${process.env.BASE_URL ?? 'http://localhost:8080'}/api/v1`;
const ISSUER = 'http://localhost:9100/realms/auction';
const BIDDERS = 100;
const AUCTIONS = 10;
const START_IN_MS = 20_000;

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const keys = [{ ...publicKey.export({ format: 'jwk' }), kid: 'load', alg: 'RS256', use: 'sig' }];
createServer((_request, response) => response.end(JSON.stringify({ keys }))).listen(9100);

function token(sub) {
  const iat = Math.floor(Date.now() / 1000);
  const claims = { iss: ISSUER, aud: 'auction-api', sub, iat, exp: iat + 7200 };
  const content = [{ alg: 'RS256', kid: 'load' }, claims]
    .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
    .join('.');
  return `${content}.${createSign('RSA-SHA256').update(content).sign(privateKey, 'base64url')}`;
}

async function post(path, auth, body, headers = {}) {
  const response = await fetch(API + path, {
    method: 'POST',
    headers: { ...(auth && { Authorization: `Bearer ${auth}` }), 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body ?? {}),
  });
  if (!response.ok) {
    throw new Error(`${path}: ${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? undefined : response.json();
}

const run = Date.now();
const seller = token(`load-seller-${run}`);
const bidders = Array.from({ length: BIDDERS }, (_, i) => token(`load-${run}-${i}`));
const start = run + START_IN_MS;
const auctions = [];
for (let i = 0; i < AUCTIONS; i++) {
  const { id } = await post('/my-auctions', seller, {
    title: `Clock ${i}`,
    description: 'An auction for the load test',
    startingPrice: 100_000,
    bidStep: 1_000,
    startsAt: new Date(start).toISOString(),
    endsAt: new Date(start + 3_600_000).toISOString(),
  });
  await post(`/my-auctions/${id}/publish`, seller);
  auctions.push(id);
}
for (const id of auctions) {
  await Promise.all(
    bidders.map(async (bidder) => {
      const { deposit, payUrl } = await post(`/auctions/${id}/deposit`, bidder);
      const paymentRef = payUrl.split('/').at(-1);
      const body = JSON.stringify({ id: `load-${deposit.id}`, paymentRef, status: 'SUCCEEDED', amount: deposit.amount });
      const signature = createHmac('sha256', process.env.AUCTION_WEBHOOK_SECRET).update(body).digest('hex');
      await post('/payment-notifications', undefined, body, { 'X-Signature': signature });
    }),
  );
}
await new Promise((resolve) => setTimeout(resolve, Math.max(0, start - Date.now())));
writeFileSync(new URL('seed.json', import.meta.url), JSON.stringify({ auctions, bidders }));
console.log(`Ready: ${AUCTIONS} auctions, ${BIDDERS} bidders. Leave this running and start the test.`);
