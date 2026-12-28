import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { CLINIC_TIME_ZONE } from '../common/clinic-calendar.ts';
import { ReminderClaims } from './reminder-claims.ts';
import { type Reminder, ReminderGateway } from './reminder.ts';

const EVERY_HOUR_FROM_9_TO_18 = '0 0 9-18 * * *';

@Injectable()
export class ReminderJob {
  private readonly logger = new Logger(ReminderJob.name);

  constructor(
    private readonly claims: ReminderClaims,
    private readonly gateway: ReminderGateway,
  ) {}

  // #region loop
  /** Runs in every instance of the application. The claims keep them apart. */
  @Cron(EVERY_HOUR_FROM_9_TO_18, { timeZone: CLINIC_TIME_ZONE, waitForCompletion: true })
  async sendForTomorrow(): Promise<void> {
    let sent = 0;
    // Released after the loop, or the next batch would claim them again at once.
    const failed: Reminder[] = [];
    try {
      for (let batch = await this.claims.claimForTomorrow(); batch.length > 0; ) {
        for (const reminder of batch) {
          if (await this.trySend(reminder)) {
            sent++;
          } else {
            failed.push(reminder);
          }
        }
        batch = await this.claims.claimForTomorrow();
      }
    } finally {
      for (const reminder of failed) {
        await this.claims.release(reminder);
      }
    }
    this.logger.log(`Reminders sent: ${sent}, failed: ${failed.length}`);
  }
  // #endregion loop

  private async trySend(reminder: Reminder): Promise<boolean> {
    try {
      await this.gateway.send(reminder);
      return true;
    } catch (error) {
      // The name only: the message of an error can quote the request.
      const reason = error instanceof Error ? error.name : 'unknown';
      this.logger.warn(`Reminder for appointment ${reminder.appointmentId} failed: ${reason}`);
      return false;
    }
  }
}
