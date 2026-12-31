import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { server } from '../src/server.js';

let address;
before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  address = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('the health page says ok', async () => {
  const response = await fetch(`${address}/health`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
});

test('an unknown page is 404', async () => {
  assert.equal((await fetch(`${address}/beer`)).status, 404);
});
