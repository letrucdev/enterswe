import { brew } from './brew.js';

async function serve() {
  console.log('Bắt đầu pha');
  const message = await brew('Bạc xỉu');
  console.log(message);
  return 'Phục vụ xong';
}

const result = serve();
console.log('Quầy vẫn nhận khách');
console.log(await result);
