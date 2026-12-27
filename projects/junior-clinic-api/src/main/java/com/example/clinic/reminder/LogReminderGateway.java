package com.example.clinic.reminder;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** For development, where no message service exists. Logs the id only, never the address. */
class LogReminderGateway implements ReminderGateway {

    private static final Logger log = LoggerFactory.getLogger(LogReminderGateway.class);

    @Override
    public void send(Reminder reminder) {
        log.info("Reminder for appointment {} would be sent now", reminder.appointmentId());
    }
}
