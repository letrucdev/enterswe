import { Server } from 'socket.io';

const roomOf = (orderId: number) => `order:${orderId}`;

// #region open
export function openBell(port: number): Server {
  const server = new Server(port);
  server.on('connection', (socket) => {
    socket.on('follow', async (orderId: number, answer: (text: string) => void) => {
      await socket.join(roomOf(orderId));
      answer(`Đang theo dõi đơn ${orderId}`);
    });
  });
  return server;
}
// #endregion open

// #region ring
export function ring(server: Server, orderId: number): void {
  server.to(roomOf(orderId)).emit('order', `Đơn ${orderId} đã xong`);
}
// #endregion ring
