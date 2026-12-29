import { startServer } from './coffee-server.ts';
import { createHttp } from './create-http.ts';

// #region timeout
const server = await startServer([], 1000);
const http = await createHttp({ baseUrl: server.url, timeout: '200ms', retry: false });

try {
  await http.get('/beans');
} catch (error) {
  console.log((error as Error).name);
}
server.stop();
// #endregion timeout
