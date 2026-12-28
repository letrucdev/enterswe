import { CurrentUser, WsAuthenticator } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { Repository } from 'typeorm';
import { z } from 'zod';
import type { Customer } from '../auth/cafe-auth.ts';
import { Order } from '../ordering/index.ts';

const FollowRequest = z.object({ orderId: z.int().positive() });

type Answer = { ok: true; status: string } | { ok: false; code: 'VALIDATION_FAILED' | 'ORDER_NOT_FOUND' };

const SECOND_MS = 1000;

const orderRoom = (id: number) => `order:${id}`;

@WebSocketGateway({ transports: ['websocket'] })
export class PickupGateway implements OnGatewayConnection<Socket> {
  @WebSocketServer()
  private readonly server!: Server;

  constructor(
    private readonly authenticator: WsAuthenticator,
    @InjectRepository(Order) private readonly orders: Repository<Order>,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    const login = await this.authenticator.authenticateConnection(client);
    if (login) {
      const { exp } = login.session as { exp: number };
      const expiry = setTimeout(() => client.disconnect(true), exp * SECOND_MS - Date.now());
      client.once('disconnect', () => clearTimeout(expiry));
    }
  }

  /** Joins only after the check: an order of somebody else must not even be joined for a moment. */
  @SubscribeMessage('follow')
  async follow(
    @ConnectedSocket() client: Socket,
    @CurrentUser() customer: Customer,
    @MessageBody() body: unknown,
  ): Promise<Answer> {
    const { data } = FollowRequest.safeParse(body);
    if (!data) {
      return { ok: false, code: 'VALIDATION_FAILED' };
    }
    const mine = { id: data.orderId, customerId: customer.id };
    if (!(await this.orders.existsBy(mine))) {
      return { ok: false, code: 'ORDER_NOT_FOUND' };
    }
    await client.join(orderRoom(data.orderId));
    // Read after joining. A change in between arrives as a message.
    const { status } = await this.orders.findOneByOrFail(mine);
    return { ok: true, status };
  }

  sendStatus({ id, status }: Order): void {
    this.server.to(orderRoom(id)).emit('order', { orderId: id, status });
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Order])],
  providers: [PickupGateway],
  exports: [PickupGateway],
})
export class PickupModule {}
