import type { ResilienceService } from '@nestjs/resilience';

// #region label
/** Asks whether the beans are in stock. The page shows an answer in every case. */
export function stockLabel(resilience: ResilienceService, ask: () => Promise<string>): Promise<string> {
  const policy = resilience.create({
    timeout: '300ms',
    fallback: { handler: () => 'unknown', handleIf: () => true },
  });
  return policy.execute(ask);
}
// #endregion label
