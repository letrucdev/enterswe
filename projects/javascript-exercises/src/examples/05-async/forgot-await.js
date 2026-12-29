import { brew } from './brew.js';

const order = brew('Đen đá');
console.log(`Của bạn: ${order}`);
console.log(`Của bạn: ${await order}`);
