package com.example.delivery.order;

import com.example.delivery.order.message.DispatchEvent;
import com.example.delivery.order.message.DispatchEvent.CourierAssigned;
import com.example.delivery.order.message.DispatchEvent.DispatchReleased;
import com.example.delivery.order.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.order.message.DispatchEvent.ParcelPickedUp;
import com.example.delivery.order.wallet.Wallets;
import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The saga of a delivery: take the money, have it dispatched, and give the money back when that fails (ADR 0002). */
@Service
@Transactional
public class DeliveryService {

    private static final Logger log = LoggerFactory.getLogger(DeliveryService.class);
    private static final int LIST_SIZE = 50;

    private final JdbcClient jdbc;
    private final Deliveries deliveries;
    private final Wallets wallets;
    private final Dispatch dispatch;
    private final Clock clock;

    DeliveryService(JdbcClient jdbc, Deliveries deliveries, Wallets wallets, Dispatch dispatch, Clock clock) {
        this.jdbc = jdbc;
        this.deliveries = deliveries;
        this.wallets = wallets;
        this.dispatch = dispatch;
        this.clock = clock;
    }

    // #region place
    public Delivery place(String customerId, UUID key, DeliveryRequest request) {
        long fee = feeFor(request.zone());
        return deliveries.add(customerId, key, request, fee, clock.instant())
                .map(delivery -> {
                    wallets.charge(customerId, delivery.id(), fee);
                    dispatch.request(delivery);
                    return delivery;
                })
                .orElseGet(() -> deliveries.findByKey(customerId, key).orElseThrow());
    }
    // #endregion place

    @Transactional(readOnly = true)
    public Delivery get(String customerId, long id) {
        return deliveries.find(customerId, id).orElseThrow(() -> new BusinessException(OrderError.DELIVERY_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Delivery> list(String customerId, long before) {
        return deliveries.page(customerId, before, LIST_SIZE);
    }

    // #region cancel
    public Delivery cancel(String customerId, long id) {
        get(customerId, id);
        boolean started = startCancelling(id, CloseReason.CUSTOMER);
        Delivery delivery = get(customerId, id);
        // Asking twice is fine. The first answer may have been lost on the way.
        if (!started && delivery.closeReason() != CloseReason.CUSTOMER) {
            throw new BusinessException(OrderError.DELIVERY_CLOSED);
        }
        return delivery;
    }

    /** BR-06. Does nothing when a courier was found in the meantime. */
    public void giveUp(long id) {
        startCancelling(id, CloseReason.NO_COURIER);
    }

    private boolean startCancelling(long id, CloseReason reason) {
        return deliveries.startCancelling(id, reason)
                .map(delivery -> {
                    if (dispatch.release(delivery)) {
                        finishCancelling(id);
                    }
                    return true;
                })
                .orElse(false);
    }

    /** The compensation. It runs at most once, because only one update can leave CANCELLING. */
    private boolean finishCancelling(long id) {
        return deliveries.finishCancelling(id, clock.instant())
                .map(delivery -> {
                    wallets.refund(delivery.customerId(), id, delivery.fee());
                    return true;
                })
                .orElse(false);
    }
    // #endregion cancel

    // #region events
    public void on(DispatchEvent event) {
        long id = event.deliveryId();
        boolean changed = switch (event) {
            case CourierAssigned e ->
                    deliveries.assignedByDispatch(id, e.courierId(), e.courierName(), e.at()).isPresent();
            case ParcelPickedUp e -> deliveries.pickUp(id, e.courierId(), e.courierName(), e.at()).isPresent();
            case ParcelDelivered e -> deliveries.deliver(id, e.at()).isPresent();
            case DispatchReleased e -> finishCancelling(id);
        };
        if (!changed) {
            // Normal while a cancellation is on its way: the courier was assigned a moment too late.
            log.info("Delivery {} ignored {}", id, event.getClass().getSimpleName());
        }
    }
    // #endregion events

    private long feeFor(String zone) {
        return jdbc.sql("SELECT fee FROM zone_fee WHERE zone = ?")
                .param(zone)
                .query(Long.class)
                .optional()
                .orElseThrow(() -> new BusinessException(OrderError.ZONE_NOT_SERVED));
    }
}
