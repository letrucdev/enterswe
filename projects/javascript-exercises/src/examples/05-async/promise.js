import { brew } from './brew.js';

const promise = brew('Đen đá');
console.log(promise);

promise.then((message) => console.log(message));
brew('Trà vải').catch((error) => console.log(error.message));
