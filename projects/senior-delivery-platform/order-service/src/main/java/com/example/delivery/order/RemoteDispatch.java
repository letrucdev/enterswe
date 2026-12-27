package com.example.delivery.order;

import com.example.delivery.order.message.DispatchCancelled;
import com.example.delivery.order.message.DispatchRequested;
import com.example.delivery.order.message.Topics;
import com.example.platform.messaging.Outbox;
import org.springframework.stereotype.Component;

@Component
public class RemoteDispatch implements Dispatch {

    private final Outbox outbox;

    RemoteDispatch(Outbox outbox) {
        this.outbox = outbox;
    }

    @Override
    public void request(Delivery delivery) {
        outbox.add(Topics.COMMANDS, delivery.id(), new DispatchRequested(
                delivery.id(),
                delivery.code(),
                delivery.zone(),
                delivery.pickupAddress(),
                delivery.dropoffAddress(),
                delivery.createdAt()));
    }

    @Override
    public boolean release(Delivery delivery) {
        outbox.add(Topics.COMMANDS, delivery.id(), new DispatchCancelled(delivery.id()));
        return false;
    }
}
