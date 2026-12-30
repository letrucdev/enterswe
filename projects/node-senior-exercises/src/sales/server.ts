import { createServer } from 'node:http';
import { exportSales, type Sale } from './sales-export.ts';

const PORT = 3000;
const SALES = 2_000_000;

// eslint-disable-next-line @typescript-eslint/require-await
async function* sales(): AsyncGenerator<Sale> {
  try {
    for (let id = 1; id <= SALES; id++) yield { id, drink: 'latte', amount: 45_000 };
  } finally {
    console.log(`source closed, ${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB in use`);
  }
}

// #region server
createServer((_request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/csv', 'Content-Encoding': 'gzip' });
  exportSales(sales(), response).catch((error: Error) => console.log(`Export stopped: ${error.message}`));
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
// #endregion server
