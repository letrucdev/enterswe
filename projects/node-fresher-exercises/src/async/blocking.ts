const startedAt = performance.now();
const elapsed = () => `${Math.round(performance.now() - startedAt)} ms`;

setTimeout(() => console.log('timer asked for 10 ms, ran after', elapsed()), 10);

// Nothing else runs while this loop holds the only thread.
while (performance.now() - startedAt < 500);
console.log('loop finished after', elapsed());
