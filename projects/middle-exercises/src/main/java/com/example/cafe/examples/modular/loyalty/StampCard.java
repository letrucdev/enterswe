package com.example.cafe.examples.modular.loyalty;

import com.example.cafe.examples.modular.ordering.OrderPlaced;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

// #region card
/** One stamp for each drink. Ordering did not have to change for this. */
@Component
public class StampCard {

    private final Map<String, Integer> stamps = new ConcurrentHashMap<>();

    @EventListener
    void on(OrderPlaced order) {
        stamps.merge(order.customer(), order.quantity(), Integer::sum);
    }

    public int stampsOf(String customer) {
        return stamps.getOrDefault(customer, 0);
    }
}
// #endregion card
