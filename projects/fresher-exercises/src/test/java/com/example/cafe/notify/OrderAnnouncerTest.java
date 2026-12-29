package com.example.cafe.notify;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class OrderAnnouncerTest {

    @Test
    void sendsTheMessageToEveryNotifier() {
        List<String> sent = new ArrayList<>();
        OrderAnnouncer announcer = new OrderAnnouncer(List.of(sent::add, sent::add));

        announcer.ready(12);

        assertThat(sent).containsExactly("Please collect order number 12", "Please collect order number 12");
    }
}
