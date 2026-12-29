import { brew } from './brew.js';

const promise = brew('Iced black coffee');
console.log(promise);

promise.then((message) => console.log(message));
brew('Lychee tea').catch((error) => console.log(error.message));
