package com.example.tickets.ordering;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** The only door of this module for other modules. */
@Component
public class PayableOrders {

    private final OrderRepository orders;

    PayableOrders(OrderRepository orders) {
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public PayableOrder require(String customerId, Long id) {
        TicketOrder order = orders.findByIdAndCustomerId(id, customerId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));
        order.requirePending();
        return new PayableOrder(order.getId(), order.total());
    }

    public record PayableOrder(Long id, long amount) {
    }
}
