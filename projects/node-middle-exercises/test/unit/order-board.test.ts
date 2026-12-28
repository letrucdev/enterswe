import { expect, test } from 'vitest';
import { OrderBoard, type OrderState } from '../../src/pickup/order-board.ts';

const state = (orderId: number, version: number, status: OrderState['status']): OrderState => ({ orderId, version, status });

test('a late message does not bring back an old status', () => {
  const board = new OrderBoard();
  board.receive(state(1, 3, 'PICKED_UP'));
  board.receive(state(1, 2, 'READY'));
  expect(board.ready).toEqual([]);
});

test('a reload removes what was picked up during the outage', async () => {
  const board = new OrderBoard();
  board.receive(state(1, 2, 'READY'));
  await board.reload(() => Promise.resolve([state(2, 2, 'READY')]));
  expect(board.ready).toEqual([2]);
});

test('messages that arrive during a reload win over its older answer', async () => {
  const board = new OrderBoard();
  await board.reload(() => {
    // The server has read its answer already. Then two messages overtake it.
    board.receive(state(1, 3, 'PICKED_UP'));
    board.receive(state(2, 2, 'READY'));
    return Promise.resolve([state(1, 2, 'READY')]);
  });
  expect(board.ready).toEqual([2]);
});
