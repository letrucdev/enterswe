import { brew } from './brew.js';

async function serve() {
  console.log('Start brewing');
  const message = await brew('White coffee');
  console.log(message);
  return 'Finished serving';
}

const result = serve();
console.log('The counter still takes customers');
console.log(await result);
