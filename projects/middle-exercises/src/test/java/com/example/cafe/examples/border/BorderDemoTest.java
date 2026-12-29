package com.example.cafe.examples.border;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class BorderDemoTest {

    @Test
    void theBarMayNotOpenTheDrawer() {
        var violations = ApplicationModules.of("com.example.cafe.examples.border").detectViolations();

        assertThat(violations.getMessages())
                .isNotEmpty()
                .allSatisfy(message -> assertThat(message).contains("'bar'", "non-exposed type", "CashDrawer"));
    }
}
