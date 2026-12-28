import { Injectable, Logger } from '@nestjs/common';
import { HttpClient } from '@nestjs/http-client';
import { CircuitOpenError, type ResiliencePolicy, ResilienceService } from '@nestjs/resilience';
import { z } from 'zod';
import { BusinessError } from '../error/business-error.ts';

export interface SessionRequest {
  /** Ours, so that support can match both systems. */
  reference: string;
  amount: number;
  payBefore: Date;
}

export interface PaymentSession {
  paymentRef: string;
  payUrl: string;
}

/** The service outside that takes and returns money. Both calls may be repeated with the same key. */
export abstract class PaymentGateway {
  abstract openSession(request: SessionRequest, idempotencyKey: string): Promise<PaymentSession>;
  abstract refund(request: { paymentRef: string; amount: number }, idempotencyKey: string): Promise<void>;
}

const PaymentSessionBody = z.object({ paymentRef: z.string().min(1).max(100), payUrl: z.url().max(1000) });

const IDEMPOTENCY_HEADER = 'Idempotency-Key';

@Injectable()
export class HttpPaymentGateway extends PaymentGateway {
  private readonly logger = new Logger(HttpPaymentGateway.name);
  private readonly policy: ResiliencePolicy;

  // #region policy
  constructor(
    private readonly http: HttpClient,
    resilience: ResilienceService,
  ) {
    super();
    // Created once: the breaker counts inside this object.
    this.policy = resilience.create(
      {
        timeout: '3s',
        circuitBreaker: { failureRateThreshold: 50, minimumCalls: 5, openDuration: '10s' },
      },
      'payment-gateway',
    );
  }
  // #endregion policy

  async openSession(request: SessionRequest, idempotencyKey: string): Promise<PaymentSession> {
    const body = { ...request, payBefore: request.payBefore.toISOString() };
    return this.post('/sessions', body, idempotencyKey, PaymentSessionBody);
  }

  async refund(request: { paymentRef: string; amount: number }, idempotencyKey: string): Promise<void> {
    await this.post('/refunds', request, idempotencyKey, z.unknown());
  }

  // #region call
  private async post<T>(
    path: string,
    body: Record<string, string | number>,
    idempotencyKey: string,
    answer: z.ZodType<T>,
  ): Promise<T> {
    try {
      return await this.policy.execute(async ({ signal }) => {
        const { data } = await this.http.post<unknown>(path, {
          json: body,
          headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
          signal,
        });
        // Inside the policy: an answer nobody can use is a failure of the gateway too.
        return answer.parse(data);
      });
    } catch (error) {
      // While the breaker is open nothing is sent, so there is nothing new to report.
      if (!(error instanceof CircuitOpenError)) {
        this.logger.warn(`POST ${path} failed: ${error instanceof Error ? error.message : 'unknown'}`);
      }
      throw new BusinessError('PAYMENT_UNAVAILABLE');
    }
  }
  // #endregion call
}

/** For development only, see `env.ts`. Accepts every payment and has a page of its own to confirm it. */
@Injectable()
export class FakePaymentGateway extends PaymentGateway {
  constructor(private readonly ownUrl: string) {
    super();
  }

  openSession(_request: SessionRequest, idempotencyKey: string): Promise<PaymentSession> {
    return Promise.resolve({ paymentRef: idempotencyKey, payUrl: `${this.ownUrl}/dev/payments/${idempotencyKey}` });
  }

  refund(): Promise<void> {
    return Promise.resolve();
  }
}
