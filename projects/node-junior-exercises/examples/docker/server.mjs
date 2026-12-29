import { createServer } from 'node:http';

const server = createServer((req, res) => res.end('Cafe is open\n'));
server.listen(8080);
// docker stop sends SIGTERM.
process.on('SIGTERM', () => server.close());
