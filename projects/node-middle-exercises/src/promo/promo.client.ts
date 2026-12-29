import { Injectable } from '@nestjs/common';
import { HttpClient } from '@nestjs/http-client';
import { type ResiliencePolicy, ResilienceService } from '@nestjs/resilience';
import { z } from 'zod';

const Promos = z.array(z.object({ code: z.string(), percent: z.int().min(1).max(100) }));

export type Promo = z.infer<typeof Promos>[number];

/** Promotions are nice to have. Without them, the menu still shows. */
@Injectable()
export class PromoClient {
  private readonly policy: ResiliencePolicy;
  private lastKnown: Promo[] = [];

  constructor(
    private readonly http: HttpClient,
    resilience: ResilienceService,
  ) {
    this.policy = resilience.create(
      {
        timeout: '300ms',
        // All of the last five calls failed. Every error counts: the URL is fixed, so a 404 is not our caller's mistake.
        circuitBreaker: {
          slidingWindow: { type: 'count', size: 5 },
          minimumCalls: 5,
          failureRateThreshold: 100,
          openDuration: '5s',
          recordIf: () => true,
        },
        fallback: { handler: () => this.lastKnown, handleIf: () => true },
      },
      'promo',
    );
  }

  today(): Promise<Promo[]> {
    return this.policy.execute(async ({ signal }) => {
      const { data } = await this.http.get<unknown>('/promos/today', { signal });
      this.lastKnown = Promos.parse(data);
      return this.lastKnown;
    });
  }
}
