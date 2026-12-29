import { z } from 'zod';
import { startServer } from './coffee-server.ts';
import { createHttp } from './create-http.ts';

// #region check
const server = await startServer();
const http = await createHttp({ baseUrl: server.url });
const Price = z.object({ price: z.int(), unit: z.string() });

const { data } = await http.get<unknown>('/beans');
const checked = Price.safeParse(data);

console.log(checked.success, checked.error?.issues[0]?.path);
server.stop();
// #endregion check
