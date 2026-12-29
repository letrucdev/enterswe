import { HttpClient, HttpClientModule, HttpResponseError } from '@nestjs/http-client';
import { Injectable, Module } from '@nestjs/common';
import { z } from 'zod';

export class DistrictNotServedError extends Error {
  override readonly name = 'DistrictNotServedError';
}

const Quote = z.object({ fee: z.int().nonnegative() });

@Injectable()
export class DeliveryClient {
  constructor(private readonly http: HttpClient) {}

  async quote(district: string): Promise<number> {
    try {
      const { data } = await this.http.get<unknown>('/quotes', { query: { district } });
      return Quote.parse(data).fee;
    } catch (error) {
      if (error instanceof HttpResponseError && error.status === 404) {
        throw new DistrictNotServedError(`No delivery to ${district}`);
      }
      throw error;
    }
  }
}

@Module({
  imports: [
    HttpClientModule.register({
      baseUrl: process.env.DELIVERY_URL ?? 'http://localhost:9100',
      timeout: '1s',
      retry: { attempts: 3, backoff: { delay: '50ms' } },
    }),
  ],
  providers: [DeliveryClient],
  exports: [DeliveryClient],
})
export class DeliveryModule {}
