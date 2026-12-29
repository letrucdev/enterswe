import { startServer } from './coffee-server.ts';
import { createHttp } from './create-http.ts';

// #region first
const server = await startServer();
const http = await createHttp({ baseUrl: server.url, timeout: '2s' });

const { status, data } = await http.get<{ price: number }>('/beans');

console.log(status, data);
server.stop();
// #endregion first
