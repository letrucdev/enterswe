package com.example.cafe.examples.tab;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;

@RecordApplicationEvents
class TabIT extends IntegrationTest {

    @Autowired
    private TabRepository tabs;

    @Autowired
    private TabService service;

    @Autowired
    private ApplicationEvents events;

    @Test
    void closingATabPublishesItsEventOnce() {
        Tab tab = new Tab(7);
        tab.add("White coffee", new Money(35_000), 2);
        Long id = tabs.save(tab).getId();

        assertThat(service.close(id)).isEqualTo(new Money(70_000));

        assertThat(events.stream(TabClosed.class)).containsExactly(new TabClosed(id, 7, new Money(70_000)));
    }
}
