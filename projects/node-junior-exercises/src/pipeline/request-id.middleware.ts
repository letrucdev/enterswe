import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

// #region middleware
export function requestId(_request: IncomingMessage, response: ServerResponse, next: () => void): void {
  console.log('1. middleware');
  response.setHeader('X-Request-Id', randomUUID());
  next();
}
// #endregion middleware
