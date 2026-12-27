package com.example.delivery.order.legacy;

import com.example.delivery.order.Delivery;
import com.example.delivery.order.Dispatch;
import com.example.delivery.order.RemoteDispatch;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/** Stands in front of the new way until the handover. */
@Component
@Primary
@ConditionalOnLegacyDispatch
class LegacyDispatch implements Dispatch {

    private final DispatchOwner owner;
    private final RemoteDispatch remote;

    LegacyDispatch(DispatchOwner owner, RemoteDispatch remote) {
        this.owner = owner;
        this.remote = remote;
    }

    @Override
    public void request(Delivery delivery) {
        // Local: LegacyAssigner finds the row by itself.
        if (!owner.isLocal()) {
            remote.request(delivery);
        }
    }

    @Override
    public boolean release(Delivery delivery) {
        return owner.isLocal() || remote.release(delivery);
    }
}
