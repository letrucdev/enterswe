import { type KafkaOptions, Transport } from '@nestjs/microservices';
import { logLevel } from 'kafkajs';

const CLIENT_ID = 'auction-api';

/** Servers with the same group share the partitions, so each message is handled by one of them. */
export const CONSUMER_GROUP = 'auction-api';

// #region options
export function producerOptions(brokers: string[]): KafkaOptions {
  return {
    transport: Transport.KAFKA,
    options: {
      client: { clientId: CLIENT_ID, brokers, logLevel: logLevel.ERROR },
      producerOnlyMode: true,
      // One request at a time per connection keeps the order when a send is repeated.
      producer: { idempotent: true, maxInFlightRequests: 1 },
    },
  };
}

export function consumerOptions(brokers: string[]): KafkaOptions {
  return {
    transport: Transport.KAFKA,
    options: {
      client: { clientId: CLIENT_ID, brokers, logLevel: logLevel.ERROR },
      consumer: { groupId: CONSUMER_GROUP },
      // A group that starts for the first time also reads what was sent before.
      subscribe: { fromBeginning: true },
    },
  };
}
// #endregion options
