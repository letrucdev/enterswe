import type { HttpClient } from '@nestjs/http-client';
import type { ClinicCalendar } from '../common/clinic-calendar.ts';
import { type Reminder, ReminderGateway } from './reminder.ts';

export class HttpReminderGateway extends ReminderGateway {
  constructor(
    private readonly http: HttpClient,
    private readonly calendar: ClinicCalendar,
  ) {
    super();
  }

  /** The client does not repeat a POST by itself. The key makes it safe: the service drops a second copy. */
  async send(reminder: Reminder): Promise<void> {
    await this.http.post('/messages', {
      json: { to: reminder.email, text: this.textFor(reminder) },
      headers: { 'idempotency-key': idempotencyKey(reminder) },
      retry: { attempts: 3, methods: ['POST'] },
    });
  }

  private textFor({ startsAt }: Reminder): string {
    const time = this.calendar.at(startsAt);
    const two = (value: number) => String(value).padStart(2, '0');
    return `You have an appointment at ${two(time.hour)}:${two(time.minute)} on ${two(time.day)}/${two(time.month)}/${time.year}`;
  }
}

/** Stays the same when one reminder is sent again, and changes when the appointment moves. */
function idempotencyKey({ appointmentId, startsAt }: Reminder): string {
  return `appointment-${appointmentId}-${startsAt.getTime() / 1000}`;
}
