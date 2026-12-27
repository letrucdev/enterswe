package com.example.cafe.notify;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class OrderAnnouncer {

    private final List<Notifier> notifiers;

    public OrderAnnouncer(List<Notifier> notifiers) {
        this.notifiers = notifiers;
    }

    public void ready(long orderNumber) {
        String message = "Mời khách nhận đơn số " + orderNumber;
        notifiers.forEach(notifier -> notifier.send(message));
    }
}
