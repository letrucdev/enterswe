import { setTimeout } from 'node:timers/promises';
import { io } from 'socket.io-client';
import { openBell, ring } from './bell.ts';

const PORT = 3201;

const server = openBell(PORT);

// #region clients
const lan = io(`http://localhost:${PORT}`);
const minh = io(`http://localhost:${PORT}`);
lan.on('order', (text) => console.log('Lan received:', text));
minh.on('order', (text) => console.log('Minh received:', text));

console.log(await lan.emitWithAck('follow', 12));
console.log(await minh.emitWithAck('follow', 13));
ring(server, 12);
// #endregion clients

await setTimeout(200);
lan.disconnect();
minh.disconnect();
await server.close();
