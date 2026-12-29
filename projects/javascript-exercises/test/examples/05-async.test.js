import { describe, expect, it } from 'vitest';
import { loadMenu } from '../../src/cafe/load-menu.js';
import { outputOf } from '../helpers/output-of.js';

const TIMER_WAIT_MS = 300;

describe('bài 5: Promise và async', () => {
  it('runs a timer callback after the rest of the file', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/order-of-run.js'), TIMER_WAIT_MS)).toEqual(['1. Nhận order', '2. Nhận khách tiếp theo', '3. Pha xong']);
  });

  it('settles a promise later', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/promise.js'), TIMER_WAIT_MS)).toEqual(['Promise { <pending> }', 'Đen đá đã xong', 'Hết vải']);
  });

  it('pauses only the async function', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/await.js'))).toEqual(['Bắt đầu pha', 'Quầy vẫn nhận khách', 'Bạc xỉu đã xong', 'Phục vụ xong']);
  });

  it('catches the error of an awaited promise', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/try-catch.js'))).toEqual(['Xin lỗi: Hết vải', 'Dọn quầy']);
  });

  it('keeps the order of results in Promise.all', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/promise-all.js'))).toEqual(['bắt đầu Trà đào', 'bắt đầu Đen đá', 'xong Đen đá', 'xong Trà đào', "[ 'Trà đào', 'Đen đá' ]"]);
  });

  it('shows what a forgotten await gives', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/forgot-await.js'))).toEqual(['Của bạn: [object Promise]', 'Của bạn: Đen đá đã xong']);
  });

  it('reads the menu file', async () => {
    expect(await outputOf(() => import('../../src/cafe/print-menu.js'))).toEqual(["[ 'Đen đá', 'Trà đào' ]"]);
  });

  it('treats a missing menu file as an empty menu, but not a broken one', async () => {
    expect(await loadMenu('no-such-file.json')).toEqual([]);
    await expect(loadMenu('README.md')).rejects.toThrow(SyntaxError);
  });
});
