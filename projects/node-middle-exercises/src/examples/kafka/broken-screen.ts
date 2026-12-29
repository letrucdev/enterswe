import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

/** Fails two times on the first message, like a database that is away for a moment. */
@Controller()
export class BrokenScreen {
  private failures = 2;

  // #region broken
  @EventPattern('repairs')
  show(@Payload() { drink }: { drink: string }): void {
    if (this.failures > 0) {
      this.failures--;
      console.log(`${drink}: error`);
      throw new Error('The screen is off');
    }
    console.log(`${drink}: shown`);
  }
  // #endregion broken
}
