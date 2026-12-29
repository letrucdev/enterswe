import { startServer } from './coffee-server.ts';
import { createHttp } from './create-http.ts';

// #region retry
const server = await startServer([503, 503]);
const http = await createHttp({
  baseUrl: server.url,
  retry: { attempts: 3, backoff: { delay: '100ms' } },
});

const { data } = await http.get('/beans');

console.log('client:', data);
server.stop();
// #endregion retry
