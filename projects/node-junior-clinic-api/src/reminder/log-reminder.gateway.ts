import { Logger } from '@nestjs/common';
import { type Reminder, ReminderGateway } from './reminder.ts';

/** For development, where no message service exists. Logs the id only, never the address. */
export class LogReminderGateway extends ReminderGateway {
  private readonly logger = new Logger(LogReminderGateway.name);

  send({ appointmentId }: Reminder): Promise<void> {
    this.logger.log(`Reminder for appointment ${appointmentId} would be sent now`);
    return Promise.resolve();
  }
}
