package com.example.clinic.reminder;

import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;

@Component
public class ReminderJob {

    private static final Logger log = LoggerFactory.getLogger(ReminderJob.class);

    private final ReminderClaims claims;
    private final ReminderGateway gateway;

    public ReminderJob(ReminderClaims claims, ReminderGateway gateway) {
        this.claims = claims;
        this.gateway = gateway;
    }

    @Scheduled(cron = "${clinic.reminder.cron}", zone = "${clinic.time-zone}")
    public void sendForTomorrow() {
        int sent = 0;
        int failed = 0;
        // Failed reminders are released after the loop, or the next batch would claim them again at once.
        List<Reminder> toRelease = new ArrayList<>();
        for (List<Reminder> batch = claims.claimForTomorrow(); !batch.isEmpty(); batch = claims.claimForTomorrow()) {
            for (Reminder reminder : batch) {
                try {
                    gateway.send(reminder);
                    sent++;
                } catch (RestClientException ex) {
                    log.warn(
                            "Reminder for appointment {} failed: {}",
                            reminder.appointmentId(),
                            ex.getClass().getSimpleName());
                    toRelease.add(reminder);
                    failed++;
                }
            }
        }
        toRelease.forEach(claims::release);
        log.info("Reminders sent: {}, failed: {}", sent, failed);
    }
}
