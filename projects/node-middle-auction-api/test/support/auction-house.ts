import { execFile } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { OutboxRelay } from '@nestjs/outbox';
import { io, type Socket } from 'socket.io-client';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { expect, inject } from 'vitest';
import type { AuctionResponse } from '../../src/auction/index.ts';
import { AppModule } from '../../src/app.module.ts';
import type { BidResult } from '../../src/bidding/bidding.service.ts';
import { Clock, DatabaseClock } from '../../src/common/clock.ts';
import type { DepositPayment } from '../../src/deposit/deposit.service.ts';
import { BusinessError } from '../../src/error/business-error.ts';
import type { AuctionState } from '../../src/messaging/auction-event.ts';
import type { NoticeResponse } from '../../src/notice/notice.service.ts';
import { PaymentGateway, type PaymentSession, type SessionRequest } from '../../src/payment/payment-gateway.ts';
import { RedisCommands } from '../../src/redis/redis.module.ts';
import { APP_OPTIONS, startApp } from '../../src/start-app.ts';
import type { OfferResponse } from '../../src/settlement/offer.service.ts';
import { WakeUpProcessor } from '../../src/wake-up/wake-up.processor.ts';
import { WakeUps } from '../../src/wake-up/wake-ups.ts';
import { identity, type TokenOptions } from './identity-provider.ts';

const run = promisify(execFile);

export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;

export class MutableClock extends Clock {
  private instant = new Date();

  now(): Promise<Date> {
    return Promise.resolve(new Date(this.instant));
  }

  set(instant: Date): void {
    this.instant = new Date(instant);
  }

  forward(ms: number): void {
    this.instant = new Date(this.instant.getTime() + ms);
  }
}

/** Keeps the promise of a real gateway: the same key never moves money twice. */
export class TestGateway extends PaymentGateway {
  readonly refunds = new Map<string, { paymentRef: string; amount: number }>();
  refundAttempts = 0;
  failing = false;
  /** Does the work, but the answer never arrives. */
  losingAnswers = false;

  openSession(_request: SessionRequest, key: string): Promise<PaymentSession> {
    return this.answer({ paymentRef: `ref-${key}`, payUrl: `https://pay.example.com/${key}` });
  }

  refund(request: { paymentRef: string; amount: number }, key: string): Promise<void> {
    this.refundAttempts++;
    if (!this.failing) {
      this.refunds.set(key, request);
    }
    return this.answer(undefined);
  }

  private answer<T>(value: T): Promise<T> {
    return this.failing || this.losingAnswers ? Promise.reject(new BusinessError('PAYMENT_UNAVAILABLE')) : Promise.resolve(value);
  }
}

export interface User {
  id: string;
  token: string;
}

export interface Options {
  /** With the clock of the database, time passes by itself and BullMQ wakes the auctions. */
  realTime?: boolean;
  servers?: 1 | 2;
  waitForKafka?: boolean;
}

/** Starts the real application. Only the clock, the payment gateway and the identity provider are replaced. */
export async function openAuctionHouse({ realTime = false, servers: count = 1, waitForKafka = true }: Options = {}) {
  const clock = new MutableClock();
  const gateway = new TestGateway();

  async function startServer(): Promise<NestExpressApplication> {
    const testingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Clock)
      .useValue(realTime ? new DatabaseClock() : clock)
      .overrideProvider(PaymentGateway)
      .useValue(gateway)
      .compile();
    const app = testingModule.createNestApplication<NestExpressApplication>({
      ...APP_OPTIONS,
      // TEST_LOG=1 shows why a request answered 500.
      logger: process.env.TEST_LOG ? ['error', 'warn'] : false,
    });
    const { consuming } = await startApp(app, 0, '127.0.0.1');
    if (waitForKafka) {
      await consuming;
    }
    // Tests call the sweep themselves. On the test clock, a job of BullMQ would come at the wrong time.
    app.get(SchedulerRegistry).deleteInterval('sweep');
    if (!realTime) {
      await app.get(WakeUpProcessor).worker.pause(true);
    }
    return app;
  }

  const servers = [await startServer()];
  if (count === 2) {
    servers.push(await startServer());
  }
  const [app] = servers as [NestExpressApplication];
  const urls = await Promise.all(servers.map((server) => server.getUrl()));
  const dataSource = app.get(DataSource);
  const sockets: Socket[] = [];

  function call(method: 'get' | 'post' | 'put', path: string, user?: User, server = 0) {
    const test = request(urls[server]!)[method](`/api/v1${path}`);
    return user ? test.set('Authorization', `Bearer ${user.token}`) : test;
  }

  /** A new person each time, so that tests never meet each other's data. */
  function user(options: TokenOptions = {}): User {
    const id = randomUUID();
    return { id, token: identity.token(id, options) };
  }

  const now = () => (realTime ? Promise.resolve(new Date()) : clock.now());

  /** Opens in one minute and runs for an hour, unless told otherwise. */
  async function draft(seller: User, changes: Record<string, unknown> = {}): Promise<AuctionResponse> {
    const start = (await now()).getTime() + MINUTE;
    const { body } = await call('post', '/my-auctions', seller)
      .send({
        title: 'Pocket watch',
        description: 'Still works well',
        startingPrice: 1_000_000,
        bidStep: 10_000,
        startsAt: new Date(start).toISOString(),
        endsAt: new Date(start + HOUR).toISOString(),
        ...changes,
      })
      .expect(201);
    return body as AuctionResponse;
  }

  async function publish(seller: User, changes: Record<string, unknown> = {}): Promise<AuctionResponse> {
    const { id } = await draft(seller, changes);
    const { body } = await call('post', `/my-auctions/${id}/publish`, seller).expect(200);
    return body as AuctionResponse;
  }

  // #region webhook
  /** Sends a notification the way the gateway does, signed over the exact bytes. */
  function notify(notification: object, secret = process.env.AUCTION_WEBHOOK_SECRET!) {
    const body = JSON.stringify(notification);
    return call('post', '/payment-notifications')
      .set('Content-Type', 'application/json')
      .set('X-Signature', createHmac('sha256', secret).update(body).digest('hex'))
      .send(body);
  }
  // #endregion webhook

  /** Pays the newest link of a deposit or an offer. */
  async function pay(purpose: 'DEPOSIT' | 'OFFER', subjectId: number, id: string = randomUUID()): Promise<void> {
    const [payment] = await dataSource.query<{ provider_ref: string; amount: number }[]>(
      'SELECT provider_ref, amount FROM payment WHERE purpose = $1 AND subject_id = $2 ORDER BY id DESC LIMIT 1',
      [purpose, subjectId],
    );
    await notify({ id, paymentRef: payment!.provider_ref, status: 'SUCCEEDED', amount: payment!.amount }).expect(204);
  }

  async function deposit(bidder: User, auctionId: number): Promise<number> {
    const { body } = await call('post', `/auctions/${auctionId}/deposit`, bidder).expect(200);
    const { id } = (body as DepositPayment).deposit;
    await pay('DEPOSIT', id);
    return id;
  }

  async function bidders(auctionId: number, howMany: number): Promise<User[]> {
    const people = Array.from({ length: howMany }, () => user());
    await Promise.all(people.map((person) => deposit(person, auctionId)));
    return people;
  }

  function sendBid(bidder: User, auctionId: number, amount: number, { key = randomUUID(), server = 0 } = {}) {
    return call('post', `/auctions/${auctionId}/bids`, bidder, server).set('Idempotency-Key', key).send({ amount });
  }

  async function bid(bidder: User, auctionId: number, amount: number): Promise<BidResult> {
    const { body } = await sendBid(bidder, auctionId, amount).expect(201);
    return body as BidResult;
  }

  async function auction(id: number, server = 0): Promise<AuctionResponse> {
    const { body } = await call('get', `/auctions/${id}`, undefined, server).expect(200);
    return body as AuctionResponse;
  }

  /** The only offer of a person. */
  async function offerOf(buyer: User): Promise<OfferResponse> {
    const { body } = await call('get', '/offers', buyer).expect(200);
    const { items } = body as { items: OfferResponse[] };
    expect(items).toHaveLength(1);
    return items[0]!;
  }

  async function payOffer(buyer: User): Promise<OfferResponse> {
    const offer = await offerOf(buyer);
    await call('post', `/offers/${offer.id}/payment`, buyer).expect(200);
    await pay('OFFER', offer.id);
    return offerOf(buyer);
  }

  async function depositStatus(bidder: User, auctionId: number): Promise<string> {
    const { body } = await call('get', `/auctions/${auctionId}/deposit`, bidder).expect(200);
    return (body as { status: string }).status;
  }

  async function notices(person: User): Promise<string[]> {
    const { body } = await call('get', '/notices', person).expect(200);
    return (body as { items: NoticeResponse[] }).items.map(({ type }) => type).reverse();
  }

  /** Does everything whose time has come, as the sweep does every 30 seconds. */
  const sweep = (server = 0) => servers[server]!.get(WakeUps).sweep();

  function connect(token: string | undefined, server = 0): Socket {
    const socket = io(urls[server], { transports: ['websocket'], auth: { token }, reconnection: false, forceNew: true });
    sockets.push(socket);
    return socket;
  }

  async function watch(person: User, auctionId: number, server = 0) {
    const socket = connect(person.token, server);
    const received: AuctionState[] = [];
    socket.on('auction', (state: AuctionState) => received.push(state));
    const answer = (await socket.timeout(5 * SECOND).emitWithAck('watch', { auctionId })) as { auction: AuctionState };
    return { socket, received, first: answer.auction };
  }

  return {
    app,
    servers,
    clock,
    gateway,
    dataSource,
    identity,
    call,
    user,
    draft,
    publish,
    notify,
    pay,
    deposit,
    bidders,
    sendBid,
    bid,
    auction,
    offerOf,
    payOffer,
    depositStatus,
    notices,
    sweep,
    connect,
    watch,
    redis: app.get(RedisCommands),
    outboxPending: async () => (await app.get(OutboxRelay).stats()).pending,
    async close() {
      sockets.forEach((socket) => socket.disconnect());
      await Promise.all(servers.map((server) => server.close()));
    },
  };
}

export type AuctionHouse = Awaited<ReturnType<typeof openAuctionHouse>>;

// #region outage
/** Really stops the container. A mock would not show what the client libraries do when their server is gone. */
export async function stopService(name: 'redis' | 'kafka'): Promise<void> {
  await run('docker', ['stop', '--time', '5', inject(name).containerId]);
}

export async function startService(name: 'redis' | 'kafka'): Promise<void> {
  await run('docker', ['start', inject(name).containerId]);
}
// #endregion outage
