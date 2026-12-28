import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Params } from 'nestjs-pino';
import type { Env } from './env.ts';

const REQUEST_ID_HEADER = 'X-Request-Id';

// #region safe-error
/** Only these three: a PostgreSQL error also carries the row and the parameters, emails included. */
export function safeError({ name, message, stack }: Error) {
  return { type: name, message, stack };
}
// #endregion safe-error

/** Puts one id on every log line of a request and returns it, so a user can report it. */
function requestId(_req: IncomingMessage, res: ServerResponse): string {
  const id = randomUUID();
  res.setHeader(REQUEST_ID_HEADER, id);
  return id;
}

// #region options
export function loggingOptions(level: Env['LOG_LEVEL']): Params {
  return {
    pinoHttp: {
      level,
      genReqId: requestId,
      serializers: {
        // No headers: Authorization carries the token.
        req: ({ id, method, url }: { id: string; method: string; url: string }) => ({ id, method, url }),
        res: ({ statusCode }: { statusCode: number }) => ({ statusCode }),
        err: safeError,
      },
    },
  };
}
// #endregion options
