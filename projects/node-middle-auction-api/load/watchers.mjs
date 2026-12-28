/** 1,000 people watch one auction. Measures the time from the answer to a bid until each of them has the new price. */
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { io } from 'socket.io-client';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:8080';
const WATCHERS = 1000;
const BATCH = 50;
const BIDS = 40;
const PAUSE_MS = 500;

const { auctions, bidders } = JSON.parse(readFileSync(new URL('seed.json', import.meta.url), 'utf8'));
const auctionId = auctions[0];
const arrivals = new Map(); // price -> arrival times

async function watch(index) {
  const socket = io(BASE_URL, { transports: ['websocket'], auth: { token: bidders[index % bidders.length] }, forceNew: true });
  socket.on('auction', ({ currentPrice }) => arrivals.get(currentPrice)?.push(performance.now()));
  const { ok } = await socket.emitWithAck('watch', { auctionId });
  if (!ok) {
    throw new Error('watch was refused');
  }
  return socket;
}

const sockets = [];
for (let i = 0; i < WATCHERS; i += BATCH) {
  sockets.push(...(await Promise.all(Array.from({ length: BATCH }, (_, j) => watch(i + j)))));
}

let price = (await (await fetch(`${BASE_URL}/api/v1/auctions/${auctionId}`)).json()).minimumNextBid;
const delays = [];
for (let i = 0; i < BIDS; i++, price += 1_000) {
  arrivals.set(price, []);
  const response = await fetch(`${BASE_URL}/api/v1/auctions/${auctionId}/bids`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${bidders[i % bidders.length]}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': randomUUID(),
    },
    body: JSON.stringify({ amount: price }),
  });
  const accepted = performance.now();
  if (response.status !== 201) {
    throw new Error(`bid was refused: ${response.status} ${await response.text()}`);
  }
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  delays.push(...arrivals.get(price).map((arrival) => arrival - accepted));
}
delays.sort((a, b) => a - b);
const at = (share) => `${delays[Math.floor(delays.length * share)].toFixed(0)} ms`;
console.log(`${delays.length} of ${WATCHERS * BIDS} messages arrived. median ${at(0.5)}, p95 ${at(0.95)}, max ${at(0.9999)}`);
sockets.forEach((socket) => socket.disconnect());
