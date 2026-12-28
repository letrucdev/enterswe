export interface Reminder {
  appointmentId: number;
  version: number;
  email: string;
  startsAt: Date;
}

/** The outside service that delivers a message to a patient. */
export abstract class ReminderGateway {
  abstract send(reminder: Reminder): Promise<void>;
}
