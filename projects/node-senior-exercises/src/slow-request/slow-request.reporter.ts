import { Injectable, Logger } from '@nestjs/common';

export interface SlowRequest {
  method: string;
  /** The pattern of the route, not the address: an address can contain personal data. */
  route: string;
  ms: number;
}

/** What happens with a slow request. An application can pass its own class to `forRoot`. */
@Injectable()
export class SlowRequestReporter {
  private readonly logger = new Logger('SlowRequest');

  report({ method, route, ms }: SlowRequest): void {
    this.logger.warn(`${method} ${route} took ${Math.round(ms)} ms`);
  }
}
