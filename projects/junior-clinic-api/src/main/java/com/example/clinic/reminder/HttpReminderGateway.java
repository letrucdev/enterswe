package com.example.clinic.reminder;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import org.springframework.http.MediaType;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

public class HttpReminderGateway implements ReminderGateway {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm 'on' dd/MM/yyyy");

    private final RestClient client;
    private final ZoneId clinicZone;

    public HttpReminderGateway(RestClient client, ZoneId clinicZone) {
        this.client = client;
        this.clinicZone = clinicZone;
    }

    /** Retries what may pass by itself: no answer, or a 5xx. A 4xx would fail the same way again. */
    @Override
    @Retryable(
            includes = {ResourceAccessException.class, HttpServerErrorException.class},
            maxRetries = 2,
            delay = 200,
            multiplier = 2,
            jitter = 50)
    public void send(Reminder reminder) {
        client.post()
                .uri("/messages")
                .header("Idempotency-Key", reminder.idempotencyKey())
                .contentType(MediaType.APPLICATION_JSON)
                .body(new Message(reminder.email(), textFor(reminder)))
                .retrieve()
                .toBodilessEntity();
    }

    private String textFor(Reminder reminder) {
        return "You have an appointment at " + TIME.format(reminder.startsAt().atZone(clinicZone));
    }

    record Message(String to, String text) {
    }
}
