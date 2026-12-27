package com.example.tickets.messaging;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import com.example.tickets.IntegrationTest;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class InboxIT extends IntegrationTest {

    @Autowired
    private Inbox inbox;

    private final AtomicInteger works = new AtomicInteger();
    private final IncomingMessage message = new IncomingMessage(UUID.randomUUID(), "OrderPaid", "{}");

    // #region inbox
    @Test
    void eachConsumerHandlesAMessageOnce() {
        inbox.handleOnce("ticketing", message, works::incrementAndGet);
        inbox.handleOnce("ticketing", message, works::incrementAndGet);
        assertThat(works).hasValue(1);

        inbox.handleOnce("reporting", message, works::incrementAndGet);
        assertThat(works).hasValue(2);
    }

    @Test
    void aMessageThatFailedMayComeBack() {
        assertThatIllegalStateException().isThrownBy(() -> inbox.handleOnce("ticketing", message, () -> {
            throw new IllegalStateException("database is away");
        }));

        inbox.handleOnce("ticketing", message, works::incrementAndGet);
        assertThat(works).hasValue(1);
    }
    // #endregion inbox
}
