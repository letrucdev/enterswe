import { type Context, SpanKind } from '@opentelemetry/api';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import {
  AlwaysOnSampler,
  BatchSpanProcessor,
  ParentBasedSampler,
  type Sampler,
  SamplingDecision,
  type SamplingResult,
} from '@opentelemetry/sdk-trace';

const EXPORTS = Boolean(process.env.OTEL_EXPORTER_OTLP_ENDPOINT);

// #region sampler
/**
 * A trace starts with a request, a message or a job. The relay asks the database every second whether there is work;
 * without this, those questions would be most of all traces.
 */
class EntrypointSampler implements Sampler {
  shouldSample(_context: Context, _traceId: string, _name: string, kind: SpanKind): SamplingResult {
    const starts = kind === SpanKind.SERVER || kind === SpanKind.CONSUMER;
    return { decision: starts ? SamplingDecision.RECORD_AND_SAMPLED : SamplingDecision.NOT_RECORD };
  }

  toString(): string {
    return 'EntrypointSampler';
  }
}
// #endregion sampler

/**
 * Loaded before the application (see `package.json`), because it changes libraries while they are imported. Without
 * an OTLP endpoint nothing is sent, but the trace ids still appear in the log.
 */
const sdk = new NodeSDK({
  serviceName: process.env.OTEL_SERVICE_NAME ?? 'auction-api',
  sampler: new ParentBasedSampler({ root: new EntrypointSampler(), localParentSampled: new AlwaysOnSampler() }),
  spanProcessors: EXPORTS ? [new BatchSpanProcessor({ exporter: new OTLPTraceExporter() })] : [],
  metricReaders: EXPORTS ? [new PeriodicExportingMetricReader({ exporter: new OTLPMetricExporter() })] : [],
  instrumentations: [
    getNodeAutoInstrumentations({
      // A span for every file, socket and middleware hides the ones that matter.
      '@opentelemetry/instrumentation-fs': { enabled: false },
      '@opentelemetry/instrumentation-dns': { enabled: false },
      '@opentelemetry/instrumentation-net': { enabled: false },
      '@opentelemetry/instrumentation-router': { enabled: false },
      '@opentelemetry/instrumentation-express': { ignoreLayers: [/^middleware/] },
    }),
  ],
});
sdk.start();

process.once('SIGTERM', () => void sdk.shutdown());
