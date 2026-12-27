package com.example.tickets.ordering;

import com.example.tickets.catalog.Catalog;
import com.example.tickets.catalog.TicketOffer;
import com.example.tickets.inventory.Inventory;
import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import com.example.tickets.shared.Page;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Limit;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class OrderService {

    private final OrderRepository orders;
    private final Catalog catalog;
    private final Inventory inventory;
    private final JdbcClient jdbc;
    private final OrderPolicy policy;
    private final Clock clock;

    OrderService(
            OrderRepository orders,
            Catalog catalog,
            Inventory inventory,
            JdbcClient jdbc,
            OrderPolicy policy,
            Clock clock) {
        this.orders = orders;
        this.catalog = catalog;
        this.inventory = inventory;
        this.jdbc = jdbc;
        this.policy = policy;
        this.clock = clock;
    }

    // #region place
    @Transactional
    public OrderResponse place(String customerId, UUID key, PlaceOrderRequest request) {
        waitForOtherOrdersOf(customerId);
        Optional<TicketOrder> earlier = orders.findByCustomerIdAndIdempotencyKey(customerId, key);
        if (earlier.isPresent()) {
            return replay(earlier.get(), request);
        }

        TicketOffer offer = catalog.requireOffer(request.ticketTypeId());
        Instant now = clock.instant();
        if (!offer.isOnSale(now)) {
            throw new BusinessException(ErrorCode.SALES_CLOSED);
        }
        long active = orders.countActiveTickets(customerId, offer.eventId());
        if (active + request.quantity() > policy.maxPerCustomer()) {
            throw new BusinessException(ErrorCode.TICKET_LIMIT_REACHED);
        }

        TicketOrder order = orders.saveAndFlush(
                new TicketOrder(customerId, key, offer, request.quantity(), now, policy.hold()));
        // Last on purpose. Every buyer of this ticket type waits for the row it locks until the commit.
        inventory.reserve(offer.ticketTypeId(), request.quantity());
        return OrderResponse.of(order);
    }

    /** BR-06 counts several rows, so two parallel orders of one customer must take turns. Others do not wait. */
    private void waitForOtherOrdersOf(String customerId) {
        jdbc.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))")
                .param(customerId)
                .query((row, index) -> true)
                .single();
    }
    // #endregion place

    private static OrderResponse replay(TicketOrder earlier, PlaceOrderRequest request) {
        if (!earlier.isSameRequest(request)) {
            throw new BusinessException(ErrorCode.IDEMPOTENCY_KEY_REUSED);
        }
        return OrderResponse.of(earlier);
    }

    @Transactional
    public OrderResponse cancel(String customerId, Long id) {
        TicketOrder order = requireOwn(customerId, id);
        order.cancel();
        // Writes the new version now, so a parallel change is noticed before the seats are given back.
        orders.flush();
        inventory.release(order.getTicketTypeId(), order.getQuantity());
        return OrderResponse.of(order);
    }

    public OrderResponse get(String customerId, Long id) {
        return OrderResponse.of(requireOwn(customerId, id));
    }

    public Page<OrderResponse> list(String customerId, long before, int size) {
        List<OrderResponse> rows =
                orders.findByCustomerIdAndIdLessThanOrderByIdDesc(customerId, before, Limit.of(size + 1))
                        .stream()
                        .map(OrderResponse::of)
                        .toList();
        return Page.of(rows, size, last -> last.id().toString());
    }

    private TicketOrder requireOwn(String customerId, Long id) {
        return orders.findByIdAndCustomerId(id, customerId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));
    }
}
