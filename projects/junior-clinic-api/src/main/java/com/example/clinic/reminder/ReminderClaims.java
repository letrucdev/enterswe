package com.example.clinic.reminder;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Each method is one statement, so each commits by itself. */
@Component
public class ReminderClaims {

    private final JdbcClient jdbc;
    private final ReminderProperties properties;
    private final Clock clock;

    public ReminderClaims(JdbcClient jdbc, ReminderProperties properties, Clock clock) {
        this.jdbc = jdbc;
        this.properties = properties;
        this.clock = clock;
    }

    // #region claim
    /**
     * Marks the reminders of tomorrow as sent and returns them. SKIP LOCKED lets a second instance take other rows
     * instead of waiting. The version changes too, so an entity loaded earlier cannot write the old value back.
     */
    public List<Reminder> claimForTomorrow() {
        LocalDate tomorrow = LocalDate.now(clock).plusDays(1);
        return jdbc.sql("""
                UPDATE appointment a
                SET reminded_at = :now, version = a.version + 1
                FROM time_slot s, account p
                WHERE s.id = a.slot_id
                  AND p.id = a.patient_id
                  AND a.id IN (
                      SELECT due.id
                      FROM appointment due
                      JOIN time_slot due_slot ON due_slot.id = due.slot_id
                      WHERE due.status = 'BOOKED'
                        AND due.reminded_at IS NULL
                        AND due_slot.starts_at >= :from
                        AND due_slot.starts_at < :to
                      ORDER BY due_slot.starts_at
                      LIMIT :batchSize
                      FOR UPDATE OF due SKIP LOCKED)
                RETURNING a.id, a.version, p.email, s.starts_at
                """)
                .param("now", utc(clock.instant()))
                .param("from", startOf(tomorrow))
                .param("to", startOf(tomorrow.plusDays(1)))
                .param("batchSize", properties.batchSize())
                .query((row, index) -> new Reminder(
                        row.getLong("id"),
                        row.getInt("version"),
                        row.getString("email"),
                        row.getObject("starts_at", OffsetDateTime.class).toInstant()))
                .list();
    }
    // #endregion claim

    /** Gives a failed reminder back to the next run, unless the appointment changed in the meantime. */
    public void release(Reminder reminder) {
        jdbc.sql("""
                UPDATE appointment
                SET reminded_at = NULL, version = version + 1
                WHERE id = :id AND version = :version
                """)
                .param("id", reminder.appointmentId())
                .param("version", reminder.version())
                .update();
    }

    private OffsetDateTime startOf(LocalDate day) {
        return utc(day.atStartOfDay(clock.getZone()).toInstant());
    }

    private static OffsetDateTime utc(Instant instant) {
        return instant.atOffset(ZoneOffset.UTC);
    }
}
