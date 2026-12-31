import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { menu } from './bill.js';

const version = process.env.APP_VERSION ?? 'dev';

export const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json');
  if (request.url === '/health') return response.end(JSON.stringify({ status: 'ok', version }));
  if (request.url === '/menu') return response.end(JSON.stringify(menu));
  response.statusCode = 404;
  response.end(JSON.stringify({ error: 'Not found' }));
});

// Starts only with "node src/server.js", not when a test imports this file.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8080);
  server.listen(port, () => console.log(`Cafe ${version} is open on port ${port}`));
  process.on('SIGTERM', () => server.close());
}
