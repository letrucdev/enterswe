import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';

export interface Service {
  containerId: string;
  address: string;
}

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string;
    redis: Service;
    kafka: Service;
  }
}

/** Starts PostgreSQL, Redis and Kafka in Docker for the whole run. */
export default async function startServices({ provide }: TestProject) {
  const [redisPort, kafkaPort] = [await freePort(), await freePort()];
  const [postgres, redis, kafka] = await Promise.all([
    new PostgreSqlContainer('postgres:17-alpine').start(),
    new GenericContainer('redis:8-alpine')
      // A fixed port on the host: tests stop and start this container, and Docker would pick another port each time.
      .withExposedPorts({ container: 6379, host: redisPort })
      .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
      .start(),
    new GenericContainer('apache/kafka:4.4.0')
      .withExposedPorts({ container: 19092, host: kafkaPort })
      .withEnvironment({
        KAFKA_NODE_ID: '1',
        KAFKA_PROCESS_ROLES: 'broker,controller',
        KAFKA_LISTENERS: 'INSIDE://:9092,HOST://:19092,CONTROLLER://:9093',
        KAFKA_ADVERTISED_LISTENERS: `INSIDE://localhost:9092,HOST://localhost:${kafkaPort}`,
        KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'INSIDE:PLAINTEXT,HOST:PLAINTEXT,CONTROLLER:PLAINTEXT',
        KAFKA_INTER_BROKER_LISTENER_NAME: 'INSIDE',
        KAFKA_CONTROLLER_LISTENER_NAMES: 'CONTROLLER',
        KAFKA_CONTROLLER_QUORUM_VOTERS: '1@localhost:9093',
        KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: '1',
        KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: '0',
      })
      .withWaitStrategy(Wait.forLogMessage('Kafka Server started'))
      .start(),
  ]);
  provide('databaseUrl', postgres.getConnectionUri());
  provide('redis', { containerId: redis.getId(), address: `redis://localhost:${redisPort}` });
  provide('kafka', { containerId: kafka.getId(), address: `localhost:${kafkaPort}` });
  return async () => {
    await Promise.all([postgres.stop(), redis.stop(), kafka.stop()]);
  };
}

async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return port;
}
