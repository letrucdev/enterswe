package com.example.cafe.examples.modular;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.examples.modular.kitchen.BrewQueue;
import com.example.cafe.examples.modular.loyalty.StampCard;
import com.example.cafe.examples.modular.ordering.OrderDesk;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.modulith.core.ApplicationModules;

class ModularTest {

    // #region verify
    @Test
    void theModulesKeepTheirBorders() {
        ApplicationModules.of("com.example.cafe.examples.modular").verify();
    }

    @Test
    void theTangledVersionBreaksTwoRules() {
        var violations = ApplicationModules.of("com.example.cafe.examples.tangled").detectViolations();

        assertThat(violations.getMessages())
                .anySatisfy(message -> assertThat(message).contains("Cycle detected"))
                .anySatisfy(message -> assertThat(message).contains("non-exposed type"));
    }
    // #endregion verify

    // #region event
    @Test
    void oneOrderReachesTheKitchenAndTheStampCard() {
        try (var context = new AnnotationConfigApplicationContext("com.example.cafe.examples.modular")) {
            long total = context.getBean(OrderDesk.class).place("an", "White coffee", 2);

            assertThat(total).isEqualTo(70_000);
            assertThat(context.getBean(BrewQueue.class).waiting()).containsExactly("2 x White coffee");
            assertThat(context.getBean(StampCard.class).stampsOf("an")).isEqualTo(2);
        }
    }
    // #endregion event
}
