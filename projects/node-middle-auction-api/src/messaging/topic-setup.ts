import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, logLevel } from 'kafkajs';
import type { Env } from '../config/env.ts';
import { TOPICS } from './topics.ts';

/** The most servers that can share the work of one topic. */
const PARTITIONS = 6;

/** Needed before the consumers subscribe. A topic that exists already is left alone. */
@Injectable()
export class TopicSetup {
  constructor(private readonly config: ConfigService<Env, true>) {}

  async createMissing(): Promise<void> {
    const brokers = this.config.get('KAFKA_BROKERS', { infer: true });
    const admin = new Kafka({ clientId: 'auction-setup', brokers, logLevel: logLevel.ERROR }).admin();
    await admin.connect();
    try {
      const existing = await admin.listTopics();
      const missing = TOPICS.filter((topic) => !existing.includes(topic));
      if (missing.length > 0) {
        await admin.createTopics({
          waitForLeaders: true,
          topics: missing.map((topic) => ({ topic, numPartitions: PARTITIONS })),
        });
      }
    } finally {
      await admin.disconnect();
    }
  }
}
