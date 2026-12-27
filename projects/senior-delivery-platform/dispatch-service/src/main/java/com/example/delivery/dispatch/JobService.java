package com.example.delivery.dispatch;

import com.example.delivery.dispatch.CourierRepository.FreeCourier;
import com.example.delivery.dispatch.message.DispatchCommand;
import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchCancelled;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import com.example.delivery.dispatch.message.DispatchCommand.HandedOverJob;
import com.example.delivery.dispatch.message.DispatchEvent;
import com.example.delivery.dispatch.message.DispatchEvent.CourierAssigned;
import com.example.delivery.dispatch.message.DispatchEvent.DispatchReleased;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelPickedUp;
import com.example.platform.messaging.Outbox;
import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The life of a job. A step and the message about it are one transaction. */
@Service
@Transactional
public class JobService {

    private final JobRepository jobs;
    private final CourierRepository couriers;
    private final Outbox outbox;
    private final Clock clock;

    JobService(JobRepository jobs, CourierRepository couriers, Outbox outbox, Clock clock) {
        this.jobs = jobs;
        this.couriers = couriers;
        this.outbox = outbox;
        this.clock = clock;
    }

    public void on(DispatchCommand command) {
        switch (command) {
            case DispatchRequested c -> jobs.addWaiting(c);
            case DispatchCancelled c -> release(c.deliveryId());
            case CourierHandedOver c -> takeOver(c);
        }
    }

    // #region release
    private void release(long deliveryId) {
        // Not released: the courier has the parcel. ParcelPickedUp is on its way and answers the command.
        if (jobs.release(deliveryId)) {
            publish(new DispatchReleased(deliveryId, clock.instant()));
        }
    }
    // #endregion release

    private void takeOver(CourierHandedOver courier) {
        couriers.addHandedOver(courier);
        HandedOverJob job = courier.job();
        if (job != null) {
            // The courier carries this one already, so a job they got here in the meantime goes to somebody else.
            jobs.putBackFor(courier.courierId(), job.deliveryId());
            jobs.addHandedOver(courier.courierId(), job);
        }
    }

    // #region assign
    /**
     * Gives one free courier the oldest waiting job of their zone. Instances work side by side.
     *
     * @return false when there is nothing to do
     */
    public boolean assignNext() {
        Optional<FreeCourier> free = couriers.lockNextFree();
        free.ifPresent(courier -> jobs.assignOldest(courier.zone(), courier.id())
                .ifPresent(id -> publish(new CourierAssigned(id, courier.id(), courier.name(), clock.instant()))));
        return free.isPresent();
    }
    // #endregion assign

    @Transactional(readOnly = true)
    public Optional<Job> current(String courierId) {
        return jobs.findActive(courierId);
    }

    public void pickUp(String courierId, long deliveryId) {
        if (jobs.pickUp(courierId, deliveryId)) {
            publish(new ParcelPickedUp(deliveryId, courierId, couriers.name(courierId), clock.instant()));
        } else {
            requireStatus(courierId, deliveryId, "PICKED_UP");
        }
    }

    public void deliver(String courierId, long deliveryId) {
        if (jobs.deliver(courierId, deliveryId)) {
            publish(new ParcelDelivered(deliveryId, courierId, clock.instant()));
        } else {
            requireStatus(courierId, deliveryId, "DELIVERED");
        }
    }

    /** Repeating a step that succeeded is fine: the answer may have been lost on the way. */
    private void requireStatus(String courierId, long deliveryId, String status) {
        if (!jobs.hasStatus(courierId, deliveryId, status)) {
            throw new BusinessException(DispatchError.NO_SUCH_JOB);
        }
    }

    private void publish(DispatchEvent event) {
        outbox.add(DispatchEvent.TOPIC, event.deliveryId(), event);
    }
}
