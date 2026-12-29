import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, KafkaContext, Payload } from '@nestjs/microservices';

// #region screen
@Controller()
export class Screen {
  @EventPattern<string>('drinks')
  show(@Payload() { table, drink }: { table: string; drink: string }, @Ctx() context: KafkaContext): void {
    const { offset } = context.getMessage();
    console.log(`partition ${context.getPartition()}, offset ${offset}: ${table}, ${drink}`);
  }
}
// #endregion screen
