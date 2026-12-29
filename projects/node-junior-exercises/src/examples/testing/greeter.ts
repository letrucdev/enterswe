import { Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock.ts';

// #region greeter
@Injectable()
export class Greeter {
  constructor(private readonly clock: Clock) {}

  greet(): string {
    const hourInVietnam = (this.clock.now().getUTCHours() + 7) % 24;
    return hourInVietnam < 12 ? 'Chào buổi sáng' : 'Chào buổi chiều';
  }
}
// #endregion greeter
