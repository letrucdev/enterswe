import { brew } from './brew.js';

async function serve(drink) {
  try {
    console.log(await brew(drink));
  } catch (error) {
    console.log(`Sorry: ${error.message}`);
  } finally {
    console.log('Clean the counter');
  }
}

await serve('Lychee tea');
