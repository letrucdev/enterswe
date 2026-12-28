import { Injectable } from '@nestjs/common';
import { Outbox } from '@nestjs/outbox';
import { DataSource, type EntityManager } from 'typeorm';

export const MEMBER_JOINED = 'member.joined';

export interface MemberJoined {
  memberId: number;
}

@Injectable()
export class Members {
  constructor(
    private readonly dataSource: DataSource,
    private readonly outbox: Outbox<EntityManager>,
  ) {}

  /** Member and message are saved together. Sending the message is not the business of this request. */
  async join(email: string): Promise<number> {
    const memberId = await this.dataSource.transaction(async (manager) => {
      const [row] = await manager.query<{ id: number }[]>('INSERT INTO member (email) VALUES ($1) RETURNING id', [email]);
      const { id } = row!;
      await this.outbox.add(manager, { topic: MEMBER_JOINED, payload: { memberId: id } satisfies MemberJoined });
      return id;
    });
    this.outbox.notify();
    return memberId;
  }
}
