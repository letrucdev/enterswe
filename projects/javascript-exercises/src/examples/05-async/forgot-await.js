import { brew } from './brew.js';

const order = brew('Iced black coffee');
console.log(`Yours: ${order}`);
console.log(`Yours: ${await order}`);
