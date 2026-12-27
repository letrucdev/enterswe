package com.example.cafe.examples.pricing;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class CheckoutTest {

    // #region unit
    @Test
    void appliesTheHappyHourRule() {
        Checkout checkout = new Checkout(price -> price, price -> price / 2);

        assertThat(checkout.total(50_000, true)).isEqualTo(25_000);
        assertThat(checkout.total(50_000, false)).isEqualTo(50_000);
    }
    // #endregion unit

    // #region container
    @Test
    void containerWiresBothRules() {
        try (var context = new AnnotationConfigApplicationContext(
                RegularPrice.class, HappyHourPrice.class, Checkout.class)) {
            Checkout checkout = context.getBean(Checkout.class);

            assertThat(checkout.total(50_000, true)).isEqualTo(40_000);
            assertThat(context.getBean(Checkout.class)).isSameAs(checkout);
        }
    }
    // #endregion container
}
