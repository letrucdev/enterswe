setTimeout(() => console.log('3. timer'), 0);

void Promise.resolve().then(() => console.log('2. promise'));

console.log('1. code đang chạy');
