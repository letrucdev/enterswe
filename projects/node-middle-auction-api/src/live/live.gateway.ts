import { WsAuthenticator } from '@nestjs/authentication';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import { AuctionCatalog } from '../auction/index.ts';
import type { Caller } from '../auth/caller.ts';
import { SECOND_MS } from '../common/time.ts';
import { BusinessError } from '../error/business-error.ts';
import type { AuctionState } from '../messaging/auction-event.ts';

const MAX_WATCHED = 20;

const auctionRoom = (id: number) => `auction:${id}`;
const userRoom = (id: string) => `user:${id}`;

const WatchRequest = z.object({ auctionId: z.int().positive() });

type WatchError = 'VALIDATION_FAILED' | 'AUCTION_NOT_FOUND' | 'WATCH_LIMIT_REACHED';

type Answer = { ok: true; auction?: AuctionState } | { ok: false; code: WatchError };

/** `websocket` only: long polling would need the load balancer to keep a client on one server. */
@WebSocketGateway({ transports: ['websocket'] })
export class LiveGateway implements OnGatewayConnection<Socket> {
  @WebSocketServer()
  private readonly server!: Server;

  constructor(
    private readonly authenticator: WsAuthenticator,
    private readonly catalog: AuctionCatalog,
  ) {}

  // #region connection
  /**
   * The guard only looks at messages a client sends. Someone who just connects and listens never sends one, so the
   * token is checked here, and the connection ends when the token does.
   */
  async handleConnection(client: Socket): Promise<void> {
    const login = await this.authenticator.authenticateConnection(client);
    if (!login) {
      return;
    }
    const { exp } = login.session as { exp: number };
    const expiry = setTimeout(() => client.disconnect(true), exp * SECOND_MS - Date.now());
    client.once('disconnect', () => clearTimeout(expiry));
    await client.join(userRoom((login.user as Caller).id));
  }
  // #endregion connection

  // #region watch
  /** Joins first and reads second. The other way round, a bid between the two would be missed. */
  @SubscribeMessage('watch')
  async watch(@ConnectedSocket() client: Socket, @MessageBody() body: unknown): Promise<Answer> {
    const { data } = WatchRequest.safeParse(body);
    if (!data) {
      return { ok: false, code: 'VALIDATION_FAILED' };
    }
    const room = auctionRoom(data.auctionId);
    if (!client.rooms.has(room) && watchedBy(client) >= MAX_WATCHED) {
      return { ok: false, code: 'WATCH_LIMIT_REACHED' };
    }
    await client.join(room);
    try {
      return { ok: true, auction: await this.catalog.currentState(data.auctionId) };
    } catch (error) {
      await client.leave(room);
      if (error instanceof BusinessError && error.code === 'AUCTION_NOT_FOUND') {
        return { ok: false, code: error.code };
      }
      throw error;
    }
  }
  // #endregion watch

  @SubscribeMessage('unwatch')
  async unwatch(@ConnectedSocket() client: Socket, @MessageBody() body: unknown): Promise<Answer> {
    const { data } = WatchRequest.safeParse(body);
    if (!data) {
      return { ok: false, code: 'VALIDATION_FAILED' };
    }
    await client.leave(auctionRoom(data.auctionId));
    return { ok: true };
  }

  sendState(state: AuctionState): void {
    this.server.to(auctionRoom(state.auctionId)).emit('auction', state);
  }

  sendNotice(userId: string, notice: object): void {
    this.server.to(userRoom(userId)).emit('notice', notice);
  }
}

const watchedBy = (client: Socket) => [...client.rooms].filter((room) => room.startsWith('auction:')).length;
