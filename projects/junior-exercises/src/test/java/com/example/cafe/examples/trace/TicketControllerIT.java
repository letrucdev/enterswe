package com.example.cafe.examples.trace;

import static org.assertj.core.api.Assertions.assertThat;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class TicketControllerIT extends IntegrationTest {

    private final Logger logger = (Logger) LoggerFactory.getLogger(TicketController.class);
    private final ListAppender<ILoggingEvent> events = new ListAppender<>();

    @BeforeEach
    void listen() {
        events.start();
        logger.addAppender(events);
    }

    @AfterEach
    void stopListening() {
        logger.detachAppender(events);
    }

    // #region log
    @Test
    void theLogLineCarriesTheIdFromTheResponse() {
        MvcTestResult result = mvc.post().uri("/tickets/42/print").exchange();

        assertThat(result).hasStatus(HttpStatus.ACCEPTED);
        assertThat(events.list).singleElement().satisfies(event -> {
            assertThat(event.getMDCPropertyMap())
                    .containsEntry("requestId", result.getResponse().getHeader("X-Request-Id"));
            assertThat(event.getKeyValuePairs()).singleElement().hasToString("orderId=\"42\"");
        });
    }
    // #endregion log

    @Test
    void theCounterIsVisible() {
        mvc.post().uri("/tickets/42/print").exchange();

        assertThat(mvc.get().uri("/actuator/metrics/cafe.tickets.printed")).hasStatusOk();
    }
}
