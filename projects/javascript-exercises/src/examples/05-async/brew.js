/** Stands for slow work, such as a call to a database: it finishes 50 ms later. */
export function brew(drink) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (drink === 'Lychee tea') reject(new Error('Out of lychee'));
      else resolve(`${drink} is ready`);
    }, 50);
  });
}
