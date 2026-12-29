import { Injectable } from '@nestjs/common';

// #region provider
@Injectable()
export class SpecialService {
  today(): string {
    return 'Bạc xỉu';
  }
}
// #endregion provider
