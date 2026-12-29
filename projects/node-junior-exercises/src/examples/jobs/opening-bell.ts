import { Injectable, Module } from '@nestjs/common';
import { Cron, ScheduleModule } from '@nestjs/schedule';

// #region bell
@Injectable()
export class OpeningBell {
  rings = 0;

  @Cron('* * * * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  ring(): void {
    this.rings++;
    console.log(`Ring number ${this.rings}`);
  }
}

@Module({ imports: [ScheduleModule.forRoot()], providers: [OpeningBell] })
export class BellModule {}
// #endregion bell
