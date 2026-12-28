import { Injectable, type Type } from '@nestjs/common';
import { ClientProxyTransport, type OutboxMessage } from '@nestjs/outbox';
import { context, propagation, ROOT_CONTEXT } from '@opentelemetry/api';

export const KAFKA_CLIENT = Symbol('KAFKA_CLIENT');

/** What the class of the library really has. Its types only name the abstract parent. */
type Transport = Type<{ publish(message: OutboxMessage, options: { signal: AbortSignal }): Promise<void> }>;

/** Stored with a message, because the relay sends it later, outside the request that wrote it. */
export function traceHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  propagation.inject(context.active(), headers);
  return headers;
}

// #region transport
/** Sends a message inside the trace it was written in, so request, message and consumer show up as one. */
@Injectable()
export class TracedKafkaTransport extends (ClientProxyTransport(KAFKA_CLIENT) as Transport) {
  override publish(message: OutboxMessage, options: { signal: AbortSignal }): Promise<void> {
    return context.with(propagation.extract(ROOT_CONTEXT, message.headers), () => super.publish(message, options));
  }
}
// #endregion transport
