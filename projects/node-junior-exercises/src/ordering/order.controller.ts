import { Controller, Post } from '@nestjs/common';
import { OrderNumbers } from './order-numbers.ts';

@Controller('orders')
export class OrderController {
  constructor(private readonly numbers: OrderNumbers) {}

  @Post()
  async place(): Promise<{ number: number }> {
    return { number: await this.numbers.next() };
  }
}
