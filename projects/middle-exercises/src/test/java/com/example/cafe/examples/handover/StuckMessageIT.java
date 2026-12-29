package com.example.cafe.examples.handover;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.outbox.OutboxRelay;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** What one message that can never be sent does to the messages around it. */
class StuckMessageIT extends IntegrationTest {

    @Autowired
    private OutboxRelay relay;

    // #region stuck
    @Test
    void oneBadMessageKeepsTheWholeBatchWaiting() {
        write("Peach tea");
        write("x".repeat(2_000_000));

        assertThatThrownBy(relay::relay).hasStackTraceContaining("RecordTooLargeException");
        assertThat(waiting()).isEqualTo(2);

        assertThatThrownBy(relay::relay).hasStackTraceContaining("RecordTooLargeException");
        assertThat(waiting()).isEqualTo(2);
    }
    // #endregion stuck

    private void write(String payload) {
        jdbc.sql("INSERT INTO outbox_message (topic, message_key, payload) VALUES ('pickups', '1', ?)")
                .param(payload)
                .update();
    }

    private long waiting() {
        return jdbc.sql("SELECT count(*) FROM outbox_message WHERE sent_at IS NULL").query(Long.class).single();
    }
}
