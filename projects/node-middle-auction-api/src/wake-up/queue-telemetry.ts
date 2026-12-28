import { BullMQOtel } from 'bullmq-otel';

/** Carries the trace of the request that scheduled a job into the job. */
export const queueTelemetry = new BullMQOtel({ tracerName: 'auction-api' });
