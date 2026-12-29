package com.example.cafe.examples.coffee;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class BaristaTest {

    @Test
    void theContainerGivesTheBaristaAMachine() {
        try (var context = new AnnotationConfigApplicationContext(getClass().getPackageName())) {
            Barista barista = context.getBean(Barista.class);

            assertThat(barista.serve()).startsWith("Mời bạn một ly");
            assertThat(context.getBean(Barista.class)).isSameAs(barista);
        }
    }
}
