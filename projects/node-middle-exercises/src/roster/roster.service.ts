import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { serializable } from './serializable.ts';

@Injectable()
export class RosterService {
  constructor(private readonly dataSource: DataSource) {}

  /** Somebody must stay. Two people who leave at once delete different rows, so no row lock would stop them. */
  leave(day: string, barista: string): Promise<void> {
    return serializable(this.dataSource, async (manager) => {
      const members = await manager.query<{ barista: string }[]>('SELECT barista FROM shift_member WHERE day = $1', [day]);
      if (!members.some((member) => member.barista === barista)) {
        throw new NotFoundException('You are not on this shift');
      }
      if (members.length === 1) {
        throw new ConflictException('At least one person must stay on the shift');
      }
      await manager.query('DELETE FROM shift_member WHERE day = $1 AND barista = $2', [day, barista]);
    });
  }
}
