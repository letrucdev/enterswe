import { Body, Controller, Headers, HttpCode, Post, Put } from '@nestjs/common';
import { z } from 'zod';

const Stamps = z.object({ stamps: z.int().min(0) });

/** Kept in memory to show the idea only: a restart or a second server forgets every key. */
@Controller('stamp-card')
export class StampController {
  private stamps = 0;
  private readonly answers = new Map<string, { stamps: number }>();

  // #region repeat
  @Post()
  @HttpCode(200)
  add(): { stamps: number } {
    return { stamps: ++this.stamps };
  }

  @Put()
  set(@Body({ schema: Stamps }) { stamps }: z.infer<typeof Stamps>): { stamps: number } {
    this.stamps = stamps;
    return { stamps };
  }
  // #endregion repeat

  // #region key
  @Post('once')
  @HttpCode(200)
  addOnce(@Headers('idempotency-key') key: string): { stamps: number } {
    let answer = this.answers.get(key);
    if (!answer) {
      answer = { stamps: ++this.stamps };
      this.answers.set(key, answer);
    }
    return answer;
  }
  // #endregion key
}
