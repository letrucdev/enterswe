import { Injectable } from '@nestjs/common';
import { type ResiliencePolicy, ResilienceService } from '@nestjs/resilience';

// #region supplier
@Injectable()
export class Supplier {
  private readonly policy: ResiliencePolicy;

  constructor(resilience: ResilienceService) {
    this.policy = resilience.create(
      { timeout: '300ms', circuitBreaker: { minimumCalls: 3, failureRateThreshold: 50, openDuration: '1s' } },
      'supplier',
    );
  }

  /** Runs `call` under the policy. The signal tells it when to give up. */
  ask(call: (signal: AbortSignal) => Promise<string>): Promise<string> {
    return this.policy.execute(({ signal }) => call(signal));
  }
}
// #endregion supplier
