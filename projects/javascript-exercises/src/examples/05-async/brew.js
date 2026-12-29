/** Stands for slow work, such as a call to a database: it finishes 50 ms later. */
export function brew(drink) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (drink === 'Trà vải') reject(new Error('Hết vải'));
      else resolve(`${drink} đã xong`);
    }, 50);
  });
}
