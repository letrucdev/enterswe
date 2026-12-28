import { BadRequestException, Body, Controller, Headers, HttpCode, Param, Post } from '@nestjs/common';
import { z } from 'zod';
import { type Receipt, TopUpService } from './top-up.service.ts';

const IdempotencyKey = z.uuid();
const TopUpRequest = z.object({ amount: z.int().positive() });

@Controller('gift-cards')
export class TopUpController {
  constructor(private readonly topUps: TopUpService) {}

  @Post(':code/top-ups')
  @HttpCode(200)
  topUp(
    @Headers('idempotency-key') header: string | undefined,
    @Param('code') cardCode: string,
    @Body({ schema: TopUpRequest }) { amount }: z.infer<typeof TopUpRequest>,
  ): Promise<Receipt> {
    const { data: key } = IdempotencyKey.safeParse(header);
    if (!key) {
      throw new BadRequestException('Cần header Idempotency-Key là một UUID');
    }
    return this.topUps.topUp(key, { cardCode, amount });
  }
}
