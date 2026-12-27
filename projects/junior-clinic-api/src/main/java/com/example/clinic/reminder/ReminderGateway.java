package com.example.clinic.reminder;

/** The outside service that delivers a message to a patient. */
public interface ReminderGateway {

    void send(Reminder reminder);
}
