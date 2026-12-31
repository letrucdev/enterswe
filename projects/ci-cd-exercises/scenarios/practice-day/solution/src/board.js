import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { menu } from './bill.js';

/** The page for the screen above the counter. */
export function page() {
  const drinks = Object.entries(menu).map(([drink, price]) => `<li>${drink}: ${price} VND</li>`);
  return `<h1>Menu</h1><ul>${drinks.join('')}</ul>`;
}

// Starts only with "node src/board.js", not when a test imports this file.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createServer((request, response) => {
    response.setHeader('Content-Type', 'text/html');
    response.end(page());
  });
  server.listen(8080, () => console.log('The board is ready'));
  process.on('SIGTERM', () => server.close());
}
