package com.example.tickets.payment;

import com.example.tickets.messaging.Outbox;
import com.example.tickets.messaging.Topics;
import com.example.tickets.ordering.PayableOrders;
import com.example.tickets.ordering.PayableOrders.PayableOrder;
import com.example.tickets.payment.Payments.Payment;
import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PayableOrders orders;
    private final PaymentGateway gateway;
    private final Payments payments;
    private final Outbox outbox;

    PaymentService(PayableOrders orders, PaymentGateway gateway, Payments payments, Outbox outbox) {
        this.orders = orders;
        this.gateway = gateway;
        this.payments = payments;
        this.outbox = outbox;
    }

    /** Not transactional on purpose: the gateway may take seconds, and a connection must not wait with it. */
    String start(String customerId, Long orderId) {
        PayableOrder order = orders.require(customerId, orderId);
        return payments.findByOrder(orderId)
                .map(Payment::payUrl)
                .orElseGet(() -> {
                    PaymentGateway.Session session = gateway.createSession(orderId, order.amount());
                    payments.add(orderId, session, order.amount());
                    return session.payUrl();
                });
    }

    // #region notify
    @Transactional
    public void handle(PaymentNotification notification) {
        if (!payments.remember(notification.id())) {
            return;
        }
        // Answering 404 makes the gateway try again. It may be faster than our own INSERT.
        Payment payment = payments.findByRef(notification.paymentRef())
                .orElseThrow(() -> new BusinessException(ErrorCode.PAYMENT_NOT_FOUND));
        if (!notification.succeeded()) {
            log.info("Payment for order {} did not succeed", payment.orderId());
            return;
        }
        if (notification.amount() != payment.amount()) {
            log.error("Payment for order {} has a wrong amount", payment.orderId());
            throw new BusinessException(ErrorCode.PAYMENT_MISMATCH);
        }
        // Another notification id may still report the same success.
        if (payments.change(payment.orderId(), "CREATED", "SUCCEEDED")) {
            outbox.add(Topics.PAYMENTS, payment.orderId(), new PaymentSucceeded(payment.orderId()));
        }
    }
    // #endregion notify

    @Transactional
    public void refunded(Long orderId) {
        if (payments.change(orderId, "SUCCEEDED", "REFUNDED")) {
            outbox.add(Topics.PAYMENTS, orderId, new PaymentRefunded(orderId));
        }
    }

    record PaymentSucceeded(Long orderId) {
    }

    record PaymentRefunded(Long orderId) {
    }
}
