import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

// #region bar
@Injectable()
export class Bar {
  constructor(@Inject('KAFKA') private readonly kafka: ClientKafka) {}

  async finished(table: string, drink: string): Promise<void> {
    await lastValueFrom(this.kafka.emit('drinks', { key: table, value: { table, drink } }));
  }
}
// #endregion bar
