import { setTimeout } from 'node:timers/promises';
import { io } from 'socket.io-client';
import { openBell, ring } from '../websocket/bell.ts';

// #region main
const server1 = openBell(3211);
const server2 = openBell(3212);
const an = io('http://localhost:3211');
const binh = io('http://localhost:3212');
an.on('order', (text) => console.log('An received:', text));
binh.on('order', (text) => console.log('Binh received:', text));
await an.emitWithAck('follow', 12);
await binh.emitWithAck('follow', 12);

ring(server2, 12);
// #endregion main

await setTimeout(200);
an.disconnect();
binh.disconnect();
await Promise.all([server1.close(), server2.close()]);
