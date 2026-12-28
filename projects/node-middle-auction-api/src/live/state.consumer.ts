import { Public } from '@nestjs/authentication';
import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { readState } from '../messaging/envelope.ts';
import { AUCTION_STATE_TOPIC } from '../messaging/topics.ts';
import { LiveGateway } from './live.gateway.ts';

/** `@Public()`: the global guard also runs for messages, and Kafka has no user. */
@Public()
@Controller()
export class StateConsumer {
  constructor(private readonly live: LiveGateway) {}

  /** A repeated message does no harm: clients ignore a version they have already seen. */
  @EventPattern(AUCTION_STATE_TOPIC)
  broadcast(@Payload() message: unknown): void {
    const received = readState(message);
    if (received) {
      this.live.sendState(received.payload);
    }
  }
}
