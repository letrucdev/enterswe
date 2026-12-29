import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';

// #region server
/** A pretend supplier: it answers with the given statuses in turn, then 200. */
export async function startServer(statuses: number[] = [], delayMs = 0) {
  const server = createServer((req, res) => {
    void sleep(delayMs, undefined, { ref: false }).then(() => {
      const status = statuses.shift() ?? 200;
      console.log(`server: ${req.method} ${req.url} -> ${status}`);
      res.writeHead(status, { 'content-type': 'application/json' }).end('{"price":30000}');
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { url, stop: () => (server.closeAllConnections(), server.close()) };
}
// #endregion server
