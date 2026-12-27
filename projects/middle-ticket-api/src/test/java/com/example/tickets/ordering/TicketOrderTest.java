package com.example.tickets.ordering;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.tickets.catalog.TicketOffer;
import com.example.tickets.shared.BusinessException;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class TicketOrderTest {

    private static final Instant NOW = Instant.parse("2027-03-01T03:00:00Z");
    private static final TicketOffer OFFER =
            new TicketOffer(1L, 1L, 200_000, NOW, NOW.plus(Duration.ofDays(1)));

    private final TicketOrder order =
            new TicketOrder("an", UUID.randomUUID(), OFFER, 3, NOW, Duration.ofMinutes(10));

    @Test
    void aNewOrderHoldsSeatsForTenMinutes() {
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(order.getExpiresAt()).isEqualTo(NOW.plusSeconds(600));
        assertThat(order.total()).isEqualTo(600_000);
    }

    @Test
    void moneyForAPendingOrderPaysIt() {
        assertThat(order.acceptPayment()).isTrue();
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThatThrownBy(order::cancel).isInstanceOf(BusinessException.class);
    }

    @Test
    void moneyForAClosedOrderGoesBack() {
        order.cancel();

        assertThat(order.acceptPayment()).isFalse();
        assertThat(order.getStatus()).isEqualTo(OrderStatus.REFUND_DUE);
    }

    @Test
    void aSecondPaymentIsNeverHiddenSilently() {
        order.acceptPayment();

        assertThatIllegalStateException().isThrownBy(order::acceptPayment);
    }

    @Test
    void ticketsAreOnSaleFromTheOpeningUntilTheStart() {
        assertThat(OFFER.isOnSale(NOW.minusMillis(1))).isFalse();
        assertThat(OFFER.isOnSale(NOW)).isTrue();
        assertThat(OFFER.isOnSale(OFFER.startsAt())).isFalse();
    }
}
