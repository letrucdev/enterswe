import { HttpResponseError } from '@nestjs/http-client';
import { startServer } from './coffee-server.ts';
import { createHttp } from './create-http.ts';

// #region post
const server = await startServer([503, 503]);
const http = await createHttp({ baseUrl: server.url });

try {
  await http.post('/orders', { json: { cups: 2 } });
} catch (error) {
  console.log('client:', (error as HttpResponseError).status);
}

const headers = { 'idempotency-key': 'order-7' };
const { status } = await http.post('/orders', { json: { cups: 2 }, headers, retry: { methods: ['POST'] } });
console.log('client:', status);
server.stop();
// #endregion post
