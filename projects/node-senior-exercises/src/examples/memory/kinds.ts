const MB = 1024 * 1024;

const show = (label: string) => {
  const { heapUsed, arrayBuffers, rss } = process.memoryUsage();
  console.log(label, { heap: Math.round(heapUsed / MB), buffers: Math.round(arrayBuffers / MB), rss: Math.round(rss / MB) });
};

// #region kinds
show('start');
const orders = Array.from({ length: 1_000_000 }, (_, id) => ({ id }));
show('objects');
const photo = Buffer.alloc(100 * MB, 1);
show('buffer');
// #endregion kinds
console.log(orders.length, photo.length);
