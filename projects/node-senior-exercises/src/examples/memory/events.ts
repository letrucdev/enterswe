import { EventEmitter } from 'node:events';

// #region events
const orders = new EventEmitter();
const show = (drink: string) => console.log(`${drink} is ready`);

orders.on('ready', show);
orders.emit('ready', 'latte');
orders.off('ready', show);
orders.emit('ready', 'mocha');
console.log(`${orders.listenerCount('ready')} listeners`);
// #endregion events
