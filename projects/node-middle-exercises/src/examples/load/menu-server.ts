import { createServer } from 'node:http';

const PORT = 3055;

const server = createServer((_request, response) => {
  response.setHeader('content-type', 'application/json').end(JSON.stringify([{ name: 'Iced black coffee', price: 25_000 }]));
});
server.listen(PORT, () => console.log(`http://localhost:${PORT}`));
