package com.example.cafe.examples.trace;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TicketController {

    private static final Logger log = LoggerFactory.getLogger(TicketController.class);

    private final Counter printed;

    public TicketController(MeterRegistry meters) {
        printed = Counter.builder("cafe.tickets.printed")
                .description("Kitchen tickets sent to the printer")
                .register(meters);
    }

    // #region log
    @PostMapping("/tickets/{orderId}/print")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void print(@PathVariable long orderId) {
        printed.increment();
        log.atInfo().addKeyValue("orderId", orderId).log("Ticket printed");
    }
    // #endregion log
}
