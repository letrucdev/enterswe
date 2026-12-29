import { brew } from './brew.js';

async function serve(drink) {
  try {
    console.log(await brew(drink));
  } catch (error) {
    console.log(`Xin lỗi: ${error.message}`);
  } finally {
    console.log('Dọn quầy');
  }
}

await serve('Trà vải');
