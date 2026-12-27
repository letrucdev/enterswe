package com.example.cafe.examples.modular.ordering;

import com.example.cafe.examples.modular.ordering.internal.PriceList;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

// #region desk
@Component
public class OrderDesk {

    private final PriceList prices;
    private final ApplicationEventPublisher events;

    OrderDesk(PriceList prices, ApplicationEventPublisher events) {
        this.prices = prices;
        this.events = events;
    }

    /** Says what happened. Does not know who listens. */
    public long place(String customer, String drink, int quantity) {
        long total = prices.of(drink) * quantity;
        events.publishEvent(new OrderPlaced(customer, drink, quantity));
        return total;
    }
}
// #endregion desk
