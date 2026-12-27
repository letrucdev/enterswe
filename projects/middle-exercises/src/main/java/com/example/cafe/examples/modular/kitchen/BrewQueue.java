package com.example.cafe.examples.modular.kitchen;

import com.example.cafe.examples.modular.ordering.OrderPlaced;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

// #region listener
@Component
public class BrewQueue {

    private final List<String> waiting = new CopyOnWriteArrayList<>();

    @EventListener
    void on(OrderPlaced order) {
        waiting.add(order.quantity() + " x " + order.drink());
    }

    public List<String> waiting() {
        return List.copyOf(waiting);
    }
}
// #endregion listener
