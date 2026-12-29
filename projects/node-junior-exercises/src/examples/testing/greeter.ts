import { Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock.ts';

// #region greeter
@Injectable()
export class Greeter {
  constructor(private readonly clock: Clock) {}

  greet(): string {
    return this.clock.now().getUTCHours() < 5 ? 'Chào buổi sáng' : 'Chào buổi chiều';
  }
}
// #endregion greeter
