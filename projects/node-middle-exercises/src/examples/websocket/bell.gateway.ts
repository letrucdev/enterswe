import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

// #region gateway
@WebSocketGateway({ transports: ['websocket'] })
export class BellGateway {
  @WebSocketServer()
  private readonly server!: Server;

  @SubscribeMessage('follow')
  async follow(@ConnectedSocket() client: Socket, @MessageBody() orderId: number): Promise<string> {
    await client.join(`order:${orderId}`);
    return `Đang theo dõi đơn ${orderId}`;
  }

  announce(text: string): void {
    this.server.emit('news', text);
  }
}
// #endregion gateway
