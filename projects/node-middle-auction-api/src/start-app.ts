import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { MicroserviceOptions } from '@nestjs/microservices';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Env } from './config/env.ts';
import { RedisIoAdapter } from './live/index.ts';
import { consumerOptions } from './messaging/kafka.ts';
import { TopicSetup } from './messaging/topic-setup.ts';

const RETRY_MS = 5_000;

const ROOT = join(import.meta.dirname, '..');

/** What `main.ts` and the tests share. The raw body is for the signature of the payment gateway. */
export const APP_OPTIONS = { rawBody: true } as const;

/** @returns a promise for the moment the consumers of Kafka run. The API does not wait for it. */
export async function startApp(app: NestExpressApplication, port: number, host?: string): Promise<{ consuming: Promise<void> }> {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  app.disable('x-powered-by');
  app.useWebSocketAdapter(new RedisIoAdapter(app));
  app.connectMicroservice<MicroserviceOptions>(consumerOptions(config.get('KAFKA_BROKERS', { infer: true })));
  app.useStaticAssets(join(ROOT, 'public'));
  app.useStaticAssets(join(ROOT, 'node_modules/keycloak-js/lib'), { prefix: '/vendor' });
  await (host ? app.listen(port, host) : app.listen(port));
  return { consuming: startConsumers(app) };
}

// #region consumers
/** A server that restarts while Kafka is away still takes bids. The consumers join as soon as they can. */
async function startConsumers(app: NestExpressApplication): Promise<void> {
  const logger = new Logger('Kafka');
  for (;;) {
    try {
      await app.get(TopicSetup).createMissing();
      await app.startAllMicroservices();
      return;
    } catch (error) {
      logger.warn(`Not reachable, next try in ${RETRY_MS} ms: ${error instanceof Error ? error.message : 'unknown'}`);
    }
    // Does not keep a process alive that is shutting down.
    await setTimeout(RETRY_MS, undefined, { ref: false });
  }
}
// #endregion consumers
